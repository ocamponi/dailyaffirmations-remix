##Daily Affirmations Remix

## Setup

- Run `npm install` to install express and prisma.
- Add your MongoDB connection string to the `.env` file (see `.env.example` for an example).
- Be sure to include the name of the Database you want to connect to. For example, if your connection string is `mongodb+srv://username:password@cluster.abc.mongodb.net/MyDatabase`, you would change `MyDatabase` to any database name of your choosing.
- If you point to an existing database, you may wish to introspect the schema using the command `npx prisma db pull --force`.
- Alternately, you can start with a blank database, by pointing the connection string to a Database that doesn't exist yet (Mongo creates it automatically as soon as you refer to it).
- Run `npx prisma generate` to create the Prisma Client based on `schema.prisma`.
- Run `npm run start` to lauch the app.
