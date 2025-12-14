# -----------------------------------------
# 1️⃣ Build Stage - Vite/React Build
# -----------------------------------------
FROM node:18-alpine AS build

WORKDIR /app

# Set build-time environment variables
ARG VITE_API_URL=http://13.126.158.22:5000
ENV VITE_API_URL=$VITE_API_URL

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build


# -----------------------------------------
# 2️⃣ Serve Stage - Nginx
# -----------------------------------------
FROM nginx:stable-alpine

# Add custom Nginx config for SPA routing + API proxy
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built frontend files to Nginx
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
