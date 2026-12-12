FROM node:22-alpine
WORKDIR /app
COPY task-2-tour-enquiry-platform/backend/package*.json ./
RUN npm ci --omit=dev
COPY task-2-tour-enquiry-platform/backend/ ./
ENV NODE_ENV=production
EXPOSE 5002
CMD ["npm", "start"]
