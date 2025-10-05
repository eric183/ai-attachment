# AI Attachment Service

NestJS backend for handling image attachments and persisting them to Cloudflare R2.

## Image Upload Endpoint

- **POST** `/images`
  - Accepts multipart/form-data with up to 10 files (max 25MB each).
  - Stores each image in Cloudflare R2 and responds with the object metadata:

    ```json
    {
      "count": 1,
      "saved": [
        {
          "key": "uploads/1704067200000-d0c8...png",
          "bucket": "my-r2-bucket",
          "mimetype": "image/png",
          "size": 12345,
          "url": "https://cdn.example.com/uploads/1704067200000-d0c8...png"
        }
      ]
    }
    ```

## Cloudflare R2 Configuration

Set the following environment variables before starting the server:

| Variable | Required | Description |
| --- | --- | --- |
| `R2_ACCOUNT_ID` | ✅ | Cloudflare account identifier. |
| `R2_ACCESS_KEY_ID` | ✅ | Access key for the R2 bucket. |
| `R2_SECRET_ACCESS_KEY` | ✅ | Secret key for the R2 bucket. |
| `R2_BUCKET_NAME` | ✅ | target bucket name. |
| `R2_ENDPOINT` | ⛔️ optional | Custom endpoint (defaults to `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`). |
| `R2_REGION` | ⛔️ optional | Region hint (defaults to `auto`). |
| `R2_PUBLIC_BASE_URL` | ⛔️ optional | Public CDN/base URL used to build the `url` field. |
| `R2_BUCKET_PREFIX` | ⛔️ optional | Folder prefix prepended to each object key. |

Example `.env` snippet:

```bash
R2_ACCOUNT_ID=abcdef1234567890
R2_ACCESS_KEY_ID=AKIA...
R2_SECRET_ACCESS_KEY=xxxxxxxx
R2_BUCKET_NAME=my-r2-bucket
R2_PUBLIC_BASE_URL=https://cdn.example.com
R2_BUCKET_PREFIX=uploads
```

## Development

```bash
npm install
npm run start:dev
```
