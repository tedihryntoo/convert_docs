# Tedi Converter

Aplikasi web konversi dokumen berbasis HTML dan Vercel Serverless Functions.

## Konversi aktif
- Word (DOC, DOCX, ODT, RTF, TXT) ke PDF
- PowerPoint (PPT, PPTX, ODP) ke PDF
- Excel (XLS, XLSX, ODS, CSV) ke PDF

Konversi PDF ke Word/Excel/PowerPoint, gambar, dan HTML ditandai Segera hadir karena memerlukan mesin konversi tambahan. Tombolnya tidak diaktifkan sebelum backend tersedia.

## Deploy ke Vercel
Atur Environment Variables berikut pada Project Settings:
- `GOTENBERG_URL`: URL dasar server Gotenberg, misalnya `https://convert.domainanda.id`
- `GOTENBERG_USERNAME`: username Basic Auth Caddy jika digunakan
- `GOTENBERG_PASSWORD`: password Basic Auth Caddy jika digunakan

Setelah menambahkan atau mengubah environment variables, lakukan redeploy.

## Keamanan
Kredensial Gotenberg hanya digunakan di server-side function dan tidak dikirim ke browser. Jangan menaruh username/password di `index.html`.

## API
Frontend mengirim multipart/form-data ke `/api/convert` dengan header `x-converter-tool`. API meneruskan stream ke endpoint Gotenberg `/forms/libreoffice/convert`.
