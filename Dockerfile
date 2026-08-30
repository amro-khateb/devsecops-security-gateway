# Using a lightweight and stable Node.js image
FROM node:20-alpine

# Setting the working directory inside the container
WORKDIR /app

# Copy dependency definition files first to leverage caching
COPY package*.json ./

# Install production dependencies only to reduce image size
RUN npm ci --omit=dev

# Copy the rest of the project files
COPY . .

# The default port that the application will run on
EXPOSE 3000

# Command to run the application
CMD ["node", "server_auth.js"]