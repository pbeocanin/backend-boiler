FROM node:18

# Set the working directory
WORKDIR /app

# Copy package.json first to leverage Docker caching
COPY package.json package-lock.json ./

# Install dependencies (including dev ones for nodemon)
RUN npm install

# Install nodemon globally
RUN npm install -g nodemon

# Copy the entire app
COPY . .

# Ensure Prisma generates the client
RUN npx prisma generate

# Expose the correct port for Elastic Beanstalk
EXPOSE 8080

# Start the application using nodemon
CMD ["nodemon", "-L", "src/index.js"]
