import React, { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { QR_TYPES, emptyValues } from '../qrTypes'

const SIZES = [150, 250, 400, 600];

const QR_OPTIONS = {
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#000000", light: "#ffffff" },
};

function Field({ field, value, onChange }) {
    const id = `f-${field.name}`;

    if (field.type === "checkbox") {
        return (
            <label className="check" htmlFor={id}>
                <input id={id} type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} />
                {field.label}
            </label>
        );
    }

    return (
        <div className="field">
            <label htmlFor={id}>{field.label}</label>
            {field.type === "textarea" ? (
                <textarea id={id} rows="3" placeholder={field.placeholder} value={value}
                    onChange={e => onChange(e.target.value)} />
            ) : field.type === "select" ? (
                <select id={id} value={value} onChange={e => onChange(e.target.value)}>
                    {field.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
            ) : (
                <input id={id} type={field.inputType || "text"} placeholder={field.placeholder} value={value}
                    onChange={e => onChange(e.target.value)} />
            )}
        </div>
    );
}

function QrMain() {
    const [typeId, setTypeId] = useState("text");
    // keep the values of every type, so switching tabs does not lose what was typed
    const [values, setValues] = useState(() =>
        Object.fromEntries(QR_TYPES.map(t => [t.id, emptyValues(t)]))
    );
    const [size, setSize] = useState(250);
    const [preview, setPreview] = useState("");
    const [error, setError] = useState("");

    const type = QR_TYPES.find(t => t.id === typeId);
    const v = values[typeId];
    const payload = useMemo(() => type.build(v), [type, v]);
    const fieldError = type.invalid ? type.invalid(v) : "";

    function setField(name, val) {
        setValues(prev => ({ ...prev, [typeId]: { ...prev[typeId], [name]: val } }));
    }

    // live preview: redraw shortly after the user stops typing
    useEffect(() => {
        if (!payload) {
            setPreview("");
            setError("");
            return;
        }
        let cancelled = false;
        const timer = setTimeout(() => {
            QRCode.toDataURL(payload, { ...QR_OPTIONS, width: 480 })
                .then(url => {
                    if (cancelled) return;
                    setPreview(url);
                    setError("");
                })
                .catch(() => {
                    if (cancelled) return;
                    setPreview("");
                    setError("This is too much text for one QR code. Please shorten it.");
                });
        }, 150);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [payload]);

    const sizeNum = Number(size);
    const sizeOk = sizeNum >= 50 && sizeNum <= 2000;

    function download() {
        if (!payload || !sizeOk) return;
        QRCode.toDataURL(payload, { ...QR_OPTIONS, width: sizeNum })
            .then(url => {
                const link = document.createElement("a");
                link.href = url;
                link.download = `qrcode-${typeId}-${sizeNum}px.png`;
                document.body.appendChild(link);
                link.click();
                link.remove();
            })
            .catch(() => setError("Could not create the image. Please try again."));
    }

    const required = type.fields.find(f => f.required);

    return (
        <div className="page">
            <main className="card">
                <header className="card-head">
                    <h1>QR Code Generator</h1>
                    <p>Choose what the QR code should do, fill in the details and download it as a PNG.</p>
                </header>

                <nav className="types" aria-label="QR code type">
                    {QR_TYPES.map(t => (
                        <button
                            type="button"
                            key={t.id}
                            className={t.id === typeId ? "type active" : "type"}
                            aria-pressed={t.id === typeId}
                            onClick={() => setTypeId(t.id)}
                        >
                            {t.label}
                        </button>
                    ))}
                </nav>

                <div className="card-body">
                    <form className="form" onSubmit={e => e.preventDefault()}>
                        {type.hint && <p className="type-hint">{type.hint}</p>}

                        {type.fields
                            .filter(f => !(f.hideWhen && f.hideWhen(v)))
                            .map(f => (
                                <Field key={`${typeId}-${f.name}`} field={f} value={v[f.name]}
                                    onChange={val => setField(f.name, val)} />
                            ))}

                        {fieldError && <p className="error">{fieldError}</p>}
                        {error && <p className="error">{error}</p>}
                    </form>

                    <section className="preview">
                        <div className="preview-box">
                            {preview ? (
                                <img src={preview} alt="QR code preview" className="qr" />
                            ) : (
                                <span className="placeholder">
                                    {required ? `Fill in “${required.label}” to see the QR code` : "Your QR code will appear here"}
                                </span>
                            )}
                        </div>

                        <div className="download">
                            <label htmlFor="Sizeinput">Download size (px)</label>
                            <div className="sizes">
                                {SIZES.map(s => (
                                    <button
                                        type="button"
                                        key={s}
                                        className={sizeNum === s ? "size active" : "size"}
                                        onClick={() => setSize(s)}
                                    >
                                        {s}
                                    </button>
                                ))}
                                <input
                                    id="Sizeinput"
                                    type="number"
                                    min="50"
                                    max="2000"
                                    value={size}
                                    onChange={e => setSize(e.target.value)}
                                    aria-label="Custom size"
                                />
                            </div>
                            {!sizeOk && <p className="error">Size must be between 50 and 2000 px.</p>}
                        </div>

                        <button
                            type="button"
                            className="btn btn-primary"
                            disabled={!preview || !sizeOk}
                            onClick={download}
                        >
                            Download PNG
                        </button>
                    </section>
                </div>
            </main>

            <footer>
                Made by <a href="https://www.linkedin.com/in/bala-ece" target="_blank" rel="noopener noreferrer">Bala</a>
            </footer>
        </div>
    );
}

export default QrMain;
