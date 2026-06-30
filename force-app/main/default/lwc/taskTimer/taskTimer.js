import { LightningElement, api, wire } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';

const THEMES = {
    'Teal': { accent: '#1ec8de', success: '#2fd29a', bg: '#0a2129', card: '#14323d', text: '#ffffff', muted: '#7fa0ac' },
    'Midnight':  { accent: '#6c8cff', success: '#46d39a', bg: '#0c1020', card: '#171c33', text: '#ffffff', muted: '#8a93b5' },
    'Slate':     { accent: '#22b8cf', success: '#37b24d', bg: '#1a1d23', card: '#262b33', text: '#ffffff', muted: '#9aa4b2' },
    'Light':     { accent: '#0c8599', success: '#2b8a3e', bg: '#eef3f5', card: '#ffffff', text: '#12333d', muted: '#5c7079' }
};

export default class TaskTimer extends LightningElement {
    // Auto-populated by the record page
    @api recordId;
    @api objectApiName;

    // Field + label configuration (reusable on any object)
    @api createdFieldApi = 'CreatedDate';
    @api completedFieldApi = 'CompletedDateTime';
    @api runningLabel = 'Your task started';
    @api completedLabel = 'You completed this task in';

    // Branding configuration
    @api theme = 'Teal';
    @api accentColor;
    @api successColor;
    @api backgroundColor;
    @api cardColor;
    @api textColor;
    @api mutedColor;

    // Layout configuration
    @api maxWidth = 0;        // px; 0 = full region width
    @api minHeight = 0;       // px; 0 = auto height
    @api align = 'Left';      // Left | Center | Right
    @api density = 'Comfortable'; // Comfortable | Compact
    @api displayMode = 'Card';    // Card | Field
    @api clockStyle = 'Cards';    // Cards | Digital | Pill | Minimal

    days = '00';
    hours = '00';
    minutes = '00';
    seconds = '00';
    isDone = false;
    totalText = '';
    liveText = '';
    shortText = '';

    _createdDate = null;
    _completedDate = null;
    _interval = null;

    /* ---------------- record data ---------------- */

    get fields() {
        const obj = this.objectApiName;
        if (!obj || !this.createdFieldApi || !this.completedFieldApi) {
            return [];
        }
        return [
            `${obj}.${this.createdFieldApi}`,
            `${obj}.${this.completedFieldApi}`
        ];
    }

    @wire(getRecord, { recordId: '$recordId', fields: '$fields' })
    wiredRecord({ data, error }) {
        if (data) {
            const created = getFieldValue(data, `${this.objectApiName}.${this.createdFieldApi}`);
            const completed = getFieldValue(data, `${this.objectApiName}.${this.completedFieldApi}`);
            this._createdDate = created ? new Date(created) : null;
            this._completedDate = completed ? new Date(completed) : null;
            this.initTimer();
        } else if (error) {
            this.clearTimer();
            this._createdDate = null;
        }
    }

    get hasData() {
        return !!this._createdDate;
    }

    get isFieldMode() {
        return (this.displayMode || '').toLowerCase() === 'field';
    }

    get _style() {
        return (this.clockStyle || 'cards').toLowerCase();
    }
    get isCards() {
        return this._style === 'cards';
    }
    get isDigital() {
        return this._style === 'digital';
    }
    get isPill() {
        return this._style === 'pill';
    }
    get isMinimal() {
        return this._style === 'minimal';
    }

    get fieldClass() {
        return this.isDone ? 'slds-form-element field-mode' : 'slds-form-element field-mode running';
    }

    get dotStyle() {
        const p = this.palette;
        return `background:${this.isDone ? p.success : p.accent}`;
    }

    get currentLabel() {
        return this.isDone ? this.completedLabel : this.runningLabel;
    }

    get cardClass() {
        const c = ['timer-card'];
        if (this.isDone) {
            c.push('done');
        }
        if ((this.density || '').toLowerCase() === 'compact') {
            c.push('compact');
        }
        return c.join(' ');
    }

    /* ---------------- branding ---------------- */

    get palette() {
        const base = THEMES[this.theme] || THEMES['Teal'];
        return {
            accent: this.accentColor || base.accent,
            success: this.successColor || base.success,
            bg: this.backgroundColor || base.bg,
            card: this.cardColor || base.card,
            text: this.textColor || base.text,
            muted: this.mutedColor || base.muted
        };
    }

    get containerStyle() {
        const p = this.palette;
        const edge = this.isLight(p.card) ? this.shade(p.card, -12) : this.shade(p.card, 28);
        const bg2 = this.isLight(p.bg) ? this.shade(p.bg, -10) : this.shade(p.bg, -22);
        const eyebrow = this.shade(p.muted, 18);
        const styles = [
            `--enet-accent:${p.accent}`,
            `--enet-success:${p.success}`,
            `--enet-bg-1:${p.bg}`,
            `--enet-bg-2:${bg2}`,
            `--enet-card:${p.card}`,
            `--enet-card-edge:${edge}`,
            `--enet-num:${p.text}`,
            `--enet-label:${p.muted}`,
            `--enet-eyebrow:${eyebrow}`
        ];

        const mw = parseInt(this.maxWidth, 10);
        if (mw && mw > 0) {
            styles.push(`max-width:${mw}px`);
            if (this.align === 'Center') {
                styles.push('margin-left:auto', 'margin-right:auto');
            } else if (this.align === 'Right') {
                styles.push('margin-left:auto', 'margin-right:0');
            } else {
                styles.push('margin-left:0', 'margin-right:0');
            }
        }

        const mh = parseInt(this.minHeight, 10);
        if (mh && mh > 0) {
            styles.push(`min-height:${mh}px`);
        }

        return styles.join(';');
    }

    /* ---------------- timer ---------------- */

    initTimer() {
        this.clearTimer();
        if (!this._createdDate) {
            return;
        }

        if (this._completedDate) {
            this.isDone = true;
            this.updateDisplay();
            this.totalText = this.humanTotal(this.diffParts(this._createdDate, this._completedDate));
        } else {
            this.isDone = false;
            this.totalText = '';
            this.updateDisplay();
            this._interval = setInterval(() => this.updateDisplay(), 1000);
        }
    }

    updateDisplay() {
        const end = this._completedDate || new Date();
        const p = this.diffParts(this._createdDate, end);
        const next = {
            d: this.pad(p.d),
            h: this.pad(p.h),
            m: this.pad(p.m),
            s: this.pad(p.s)
        };

        const changed = [];
        if (next.d !== this.days) changed.push('d');
        if (next.h !== this.hours) changed.push('h');
        if (next.m !== this.minutes) changed.push('m');
        if (next.s !== this.seconds) changed.push('s');

        this.days = next.d;
        this.hours = next.h;
        this.minutes = next.m;
        this.seconds = next.s;
        this.liveText = this.humanTotal(p);
        this.shortText = this.humanShort(p);

        if (changed.length) {
            // eslint-disable-next-line @lwc/lwc/no-async-operation
            requestAnimationFrame(() => this.flip(changed));
        }
    }

    flip(keys) {
        keys.forEach((k) => {
            const node = this.template.querySelector(`[data-cell="${k}"] .num`);
            if (node) {
                node.classList.remove('flip');
                // eslint-disable-next-line no-unused-expressions
                void node.offsetWidth;
                node.classList.add('flip');
            }
        });
    }

    /* ---------------- helpers ---------------- */

    diffParts(from, to) {
        const sec = Math.floor(Math.max(0, to - from) / 1000);
        return {
            d: Math.floor(sec / 86400),
            h: Math.floor((sec % 86400) / 3600),
            m: Math.floor((sec % 3600) / 60),
            s: sec % 60
        };
    }

    pad(n) {
        return String(n).padStart(2, '0');
    }

    humanTotal(p) {
        const bits = [];
        if (p.d) bits.push(`${p.d} ${p.d === 1 ? 'day' : 'days'}`);
        if (p.h) bits.push(`${p.h} ${p.h === 1 ? 'hour' : 'hours'}`);
        if (p.m) bits.push(`${p.m} ${p.m === 1 ? 'minute' : 'minutes'}`);
        bits.push(`${p.s} ${p.s === 1 ? 'second' : 'seconds'}`);
        return bits.join(', ');
    }

    humanShort(p) {
        const bits = [];
        if (p.d) bits.push(`${p.d}d`);
        bits.push(`${this.pad(p.h)}h`, `${this.pad(p.m)}m`, `${this.pad(p.s)}s`);
        return bits.join(' ');
    }

    hexToRgb(hex) {
        if (!hex || typeof hex !== 'string') return null;
        let h = hex.trim().replace('#', '');
        if (h.length === 3) {
            h = h.split('').map((c) => c + c).join('');
        }
        if (h.length !== 6) return null;
        const r = parseInt(h.substring(0, 2), 16);
        const g = parseInt(h.substring(2, 4), 16);
        const b = parseInt(h.substring(4, 6), 16);
        if ([r, g, b].some((v) => Number.isNaN(v))) return null;
        return { r, g, b };
    }

    isLight(hex) {
        const c = this.hexToRgb(hex);
        if (!c) return false;
        const l = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
        return l > 0.6;
    }

    shade(hex, percent) {
        const c = this.hexToRgb(hex);
        if (!c) return hex;
        const t = percent < 0 ? 0 : 255;
        const p = Math.abs(percent) / 100;
        const r = Math.round((t - c.r) * p) + c.r;
        const g = Math.round((t - c.g) * p) + c.g;
        const b = Math.round((t - c.b) * p) + c.b;
        return `rgb(${r},${g},${b})`;
    }

    clearTimer() {
        if (this._interval) {
            clearInterval(this._interval);
            this._interval = null;
        }
    }

    disconnectedCallback() {
        this.clearTimer();
    }
}
