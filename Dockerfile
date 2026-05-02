# Team Task Manager — single-service image (API + Vite static build, same origin)
# Build: docker build -t team-task-manager .
# Run:   docker run -p 5000:5000 -e MONGODB_URI=... -e JWT_SECRET=... team-task-manager

FROM node:20-alpine AS client-build
WORKDIR /client
COPY client/package.json client/package-lock.json* ./
RUN npm ci
COPY client/ ./
# Same host serves /api; leave API base empty for relative /api/... requests
ENV VITE_API_URL=
RUN npm run build

FROM node:20-alpine
WORKDIR /app/server
COPY server/package.json server/package-lock.json* ./
RUN npm ci --omit=dev
COPY server/ ./
COPY --from=client-build /client/dist /app/client/dist
ENV NODE_ENV=production
ENV SERVE_CLIENT=true
EXPOSE 5000
CMD ["node", "src/index.js"]
