// Each QR type has its form fields and a build() function that turns the
// filled-in values into the text stored inside the QR code.
// build() returns "" when a required field is missing.

// Wi-Fi QR format needs \ ; , : " escaped with a backslash
function wifiEscape(s) {
    return s.replace(/([\\;,:"])/g, "\\$1");
}

// vCard needs \ ; , escaped and new lines written as \n
function vcardEscape(s) {
    return s.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");
}

function digitsOnly(s) {
    return s.replace(/[^\d]/g, "");
}

export const QR_TYPES = [
    {
        id: "text",
        label: "Link / Text",
        fields: [
            { name: "text", label: "Link or text", type: "textarea", placeholder: "https://example.com", required: true },
        ],
        build: v => v.text.trim(),
    },
    {
        id: "wifi",
        label: "Wi-Fi",
        hint: "Scanning this joins the Wi-Fi network without typing the password.",
        fields: [
            { name: "ssid", label: "Network name (SSID)", placeholder: "Home WiFi", required: true },
            {
                name: "security", label: "Security", type: "select",
                options: [
                    { value: "WPA", label: "WPA / WPA2 / WPA3" },
                    { value: "WEP", label: "WEP" },
                    { value: "nopass", label: "No password" },
                ],
            },
            { name: "password", label: "Password", placeholder: "Wi-Fi password", hideWhen: v => v.security === "nopass" },
            { name: "hidden", label: "Hidden network", type: "checkbox" },
        ],
        defaults: { security: "WPA" },
        build: v => {
            if (!v.ssid.trim()) return "";
            const sec = v.security || "WPA";
            let s = `WIFI:T:${sec};S:${wifiEscape(v.ssid)};`;
            if (sec !== "nopass") s += `P:${wifiEscape(v.password || "")};`;
            if (v.hidden) s += "H:true;";
            return s + ";";
        },
    },
    {
        id: "upi",
        label: "UPI",
        hint: "Works with GPay, PhonePe, Paytm and other UPI apps.",
        fields: [
            { name: "vpa", label: "UPI ID", placeholder: "name@okaxis", required: true },
            { name: "name", label: "Payee name", placeholder: "Your name or shop name" },
            { name: "amount", label: "Amount (₹, optional)", inputType: "number", placeholder: "Leave empty to let the payer enter it" },
            { name: "note", label: "Note (optional)", placeholder: "For order #12" },
        ],
        build: v => {
            const vpa = v.vpa.trim();
            if (!/^[\w.-]+@[\w.-]+$/.test(vpa)) return "";
            // the UPI ID is kept as it is: some UPI apps do not read "@" written as %40
            const p = [`pa=${vpa}`];
            if (v.name.trim()) p.push(`pn=${encodeURIComponent(v.name.trim())}`);
            const amt = Number(v.amount);
            if (v.amount && amt > 0) p.push(`am=${amt.toFixed(2)}`);
            p.push("cu=INR");
            if (v.note.trim()) p.push(`tn=${encodeURIComponent(v.note.trim())}`);
            return `upi://pay?${p.join("&")}`;
        },
        invalid: v => v.vpa.trim() && !/^[\w.-]+@[\w.-]+$/.test(v.vpa.trim()) ? "UPI ID should look like name@bank." : "",
    },
    {
        id: "phone",
        label: "Phone",
        fields: [
            { name: "phone", label: "Phone number", inputType: "tel", placeholder: "+91 98765 43210", required: true },
        ],
        build: v => {
            const n = v.phone.trim().replace(/[^\d+]/g, "");
            return digitsOnly(n).length >= 3 ? `tel:${n}` : "";
        },
    },
    {
        id: "email",
        label: "Email",
        fields: [
            { name: "to", label: "Email address", inputType: "email", placeholder: "someone@example.com", required: true },
            { name: "subject", label: "Subject (optional)" },
            { name: "body", label: "Message (optional)", type: "textarea" },
        ],
        build: v => {
            const to = v.to.trim();
            if (!/^[^\s@]+@[^\s@]+$/.test(to)) return "";
            const p = [];
            if (v.subject.trim()) p.push(`subject=${encodeURIComponent(v.subject.trim())}`);
            if (v.body.trim()) p.push(`body=${encodeURIComponent(v.body.trim())}`);
            return `mailto:${to}${p.length ? "?" + p.join("&") : ""}`;
        },
        invalid: v => v.to.trim() && !/^[^\s@]+@[^\s@]+$/.test(v.to.trim()) ? "Enter a valid email address." : "",
    },
    {
        id: "whatsapp",
        label: "WhatsApp",
        hint: "Opens a WhatsApp chat with this number, with the message already typed.",
        fields: [
            { name: "phone", label: "WhatsApp number with country code", inputType: "tel", placeholder: "91 98765 43210", required: true },
            { name: "message", label: "Message (optional)", type: "textarea" },
        ],
        build: v => {
            const n = digitsOnly(v.phone);
            if (n.length < 8) return "";
            const msg = v.message.trim();
            return `https://wa.me/${n}${msg ? "?text=" + encodeURIComponent(msg) : ""}`;
        },
        invalid: v => {
            const n = digitsOnly(v.phone);
            return n && n.length < 8 ? "Include the country code, for example 91 for India." : "";
        },
    },
    {
        id: "contact",
        label: "Contact",
        hint: "Scanning this offers to save the contact on the phone.",
        fields: [
            { name: "name", label: "Full name", placeholder: "Bala S", required: true },
            { name: "phone", label: "Phone", inputType: "tel" },
            { name: "email", label: "Email", inputType: "email" },
            { name: "org", label: "Company / College (optional)" },
            { name: "url", label: "Website (optional)", inputType: "url" },
        ],
        build: v => {
            const name = v.name.trim();
            if (!name) return "";
            const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${vcardEscape(name)}`, `N:${vcardEscape(name)};;;;`];
            if (v.phone.trim()) lines.push(`TEL;TYPE=CELL:${v.phone.trim()}`);
            if (v.email.trim()) lines.push(`EMAIL:${vcardEscape(v.email.trim())}`);
            if (v.org.trim()) lines.push(`ORG:${vcardEscape(v.org.trim())}`);
            if (v.url.trim()) lines.push(`URL:${v.url.trim()}`);
            lines.push("END:VCARD");
            return lines.join("\r\n");
        },
    },
];

// empty values for every field of a type, plus its defaults
export function emptyValues(type) {
    const v = {};
    type.fields.forEach(f => {
        v[f.name] = f.type === "checkbox" ? false : "";
    });
    return { ...v, ...(type.defaults || {}) };
}
