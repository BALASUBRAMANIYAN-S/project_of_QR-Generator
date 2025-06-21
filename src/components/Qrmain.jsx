import React, { useState } from 'react'

function QrMain() {
    const [img, setimg] = useState("");
    const [loading, setloading] = useState();
    const [data, setData] = useState("");
    const [size, setSize] = useState("150");

    async function Genimg() {
        setloading(true);
        try {
            const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
            setimg(url);
        } catch (error) {
            console.error("Error generating QR code:", error);
        } finally {
            setloading(false);
        }
    }

    function downloadImg() {
        if (!img) return;
        fetch(img)
            .then(res => res.blob())
            .then(blob => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = 'qrcode.png';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            })
            .catch(err => {
                console.error("Failed to download image:", err);
            });
    }

    return (
        <div className="container">
            <h1>QR CODE GENERATOR</h1>
            {img && (
                <div className="qr-preview">
                    <img src={img} alt="Qr" className='Qrimage' />
                </div>
            )}
            {loading && <p>Please wait....</p>}
            <label htmlFor="Datainput" className='input-label'>
                Data for QR Code:
            </label>
            <input
                id="Datainput"
                type="text"
                placeholder='Enter data'
                value={data}
                onChange={e => setData(e.target.value)}
                autoFocus
            />

            <br />

            <label htmlFor="Sizeinput" className='input-label'>
                Image Size (e.g. 150):
            </label>
            <input
                id="Sizeinput"
                type="number"
                min="50"
                max="1000"
                placeholder='Set image size'
                value={size}
                onChange={e => setSize(e.target.value)}
            />
            <div className='buttons'>
                <button className='button-gen' onClick={Genimg} disabled={loading || !data}>
                    {loading ? "Generating..." : "Generate"}
                </button>
                <button className='button-down' disabled={!img || loading} onClick={downloadImg}>
                    Download
                </button>
            </div>
            <footer>
                Design by : <a href="https://www.linkedin.com/in/bala-ece" target="_blank" rel="noopener noreferrer">BALA</a>
            </footer>
            </div>
        );
    }
    
    export default QrMain;
