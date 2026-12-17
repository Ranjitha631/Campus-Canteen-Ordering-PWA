# Campus Canteen Ordering PWA

A beginner-friendly Progressive Web Application for a college canteen.

## Features
- Menu with search and category filters
- Cart with quantity controls, saved after refresh
- Checkout: name, roll/staff ID, phone, order type, pickup time, payment method, kitchen note
- Order ID (CC-YYYYMMDD-001), packing charge for takeaway, printable receipt
- Order history, demo status tracking, cancel and order again
- Installable PWA with offline support

## Technologies
- HTML5: page structure
- CSS3: responsive design and styling
- JavaScript: cart and ordering interactions
- Web App Manifest: install metadata
- Service Worker + Cache API: offline asset caching

## Run locally
A PWA should be served over HTTPS or localhost (not opened directly as a file).
1. Open this folder in VS Code.
2. Start a local server, for example with the VS Code Live Server extension.
3. Open the local URL in Chrome or Edge.
4. Use the browser's install option if available.

## Deploy with GitHub Pages
1. Create a GitHub repository named `campus-canteen-pwa`.
2. Upload all files in this folder to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select **main** and **/(root)**, then save.
6. Wait for deployment. Your site URL will look like:
   `https://YOUR-USERNAME.github.io/campus-canteen-pwa/`

## Important limitation
This is a front-end demonstration. Orders and customer details are saved only in this browser (localStorage), so the canteen does not receive them. Order IDs are unique per browser only, payment is collected at the counter, and order status is simulated by time.
