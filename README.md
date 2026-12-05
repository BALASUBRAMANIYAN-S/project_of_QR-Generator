# QR Code Generator

A small web app that turns any text or URL into a QR code image you can preview and download.

## Features

- Enter any text or link and generate a QR code instantly
- Choose the image size (50 to 1000 px)
- Live preview of the generated QR code
- Download the QR code as a PNG (`qrcode.png`)

## Tech Stack

- React 19, Vite 6, ESLint
- goqr.me API (`api.qrserver.com`) for QR image generation

## Getting Started

```bash
git clone https://github.com/BALASUBRAMANIYAN-S/project_of_QR-Generator.git
cd project_of_QR-Generator
npm install
npm run dev
```

Build for production: `npm run build` then `npm run preview`.

## Usage

1. Type the text or URL into **Data for QR Code**.
2. Set the **Image Size** (default 150).
3. Click **Generate**, then **Download** to save `qrcode.png`.

## Project Structure

```
src/
├── components/Qrmain.jsx   # QR generator UI and logic
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

## Notes

An internet connection is required, because the QR image is fetched from `api.qrserver.com`.

## Author

Designed by [BALA](https://www.linkedin.com/in/bala-ece).
