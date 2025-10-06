# SSR vs CSR Comparison  
**ASP.NET Backend + React (Vite) + Next.js**

This project demonstrates and compares **Client-Side Rendering (CSR)** and **Server-Side Rendering (SSR)** approaches in modern web development.  
It uses a shared **ASP.NET backend** with two separate frontend implementations:
- **CSR:** React + Vite  
- **SSR:** Next.js  

The comparison focuses on performance, SEO, and user experience differences and is supported by **Lighthouse** and **PageSpeed Insights** analysis.

## Architecture
<img width="1200" height="570" alt="infrastrucute_diagram" src="https://github.com/user-attachments/assets/880106aa-98ec-48cd-8d4e-38dd09d479cd" />
System infrastructure diagram

### 1. Clone the Repository
```bash
git clone https://github.com/lraknic/ssr-vs-csr-ecommerce.git
cd ssr-vs-csr-ecommerce
```

### 2. Run Backend (ASP.NET)
```bash
cd Backend\ECommerce\ECommerce\
dotnet run --launch-profile https
```

### 3. Run SSR (Next.js)
```bash
cd ssr\ecommerce-nextjs\
npm install
npm run dev
```

### 4. Run CSR (React + Vite)
```bash
cd csr\ecommerce-frontend\
npm install
npm run dev
```
