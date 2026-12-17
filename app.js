require("dotenv").config();
const express = require("express");
const { ApolloServer } = require("apollo-server-express");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");
const { testConnection, initializeDatabase } = require("./config/database");
const typeDefs = require("./graphql/schema");
const resolvers = require("./graphql/resolvers");
const adminTypeDefs = require("./graphql/adminSchema");
const adminResolvers = require("./graphql/adminResolvers");
const { authenticate } = require("./middleware/auth");
const { authenticateAdmin } = require("./middleware/adminAuth");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts);
app.set("layout", "layouts/main");
app.set("layout extractScripts", true);
app.set("layout extractStyles", true);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// init db and Apollo Servers
async function startServer() {
	try {
		await testConnection();
		await initializeDatabase();

		const mainServer = new ApolloServer({
			typeDefs,
			resolvers,
			context: ({ req }) => {
				const token = req.headers.authorization || "";
				const user = authenticate(token);
				return { user };
			},
			formatError: (err) => {
				console.error("GraphQL Error:", err);
				return {
					message: err.message,
					path: err.path,
				};
			},
		});

		// second server (admin)
		const adminServer = new ApolloServer({
			typeDefs: adminTypeDefs,
			resolvers: adminResolvers,
			context: ({ req }) => {
				const token = req.headers.authorization || "";
				const user = authenticateAdmin(token);
				return { user };
			},
			formatError: (err) => {
				console.error("Admin GraphQL Error:", err);
				return {
					message: err.message,
					path: err.path,
				};
			},
			// disable introspection
            introspection: false,
		});

		await mainServer.start();
		await adminServer.start();

		mainServer.applyMiddleware({ app });
		adminServer.applyMiddleware({ app, path: "/dev/graphql" });

		app.get("/", (req, res) => {
			res.render("index", {
				title: "Home",
				user: null,
			});
		});

		app.get("/login", (req, res) => {
			res.render("login", {
				title: "Login",
				user: null,
			});
		});

		app.get("/signup", (req, res) => {
			res.render("signup", {
				title: "Sign Up",
				user: null,
			});
		});

		app.get("/dashboard", (req, res) => {
			res.render("dashboard", {
				title: "Dashboard",
				user: null,
				inviteCode: req.query.invite || null,
			});
		});

		app.get("/join/:inviteCode", (req, res) => {
			res.redirect(`/dashboard?invite=${req.params.inviteCode}`);
		});

		app.use((req, res) => {
			res.status(404).render("index", {
				title: "404 - Not Found",
				user: null,
			});
		});

		const PORT = process.env.PORT || 4000;
		app.listen(PORT, "0.0.0.0", () => {
			console.log(`Server running on port ${PORT}`);
			console.log(`GraphQL endpoint: http://localhost:${PORT}/graphql`);
			console.log(`Admin GraphQL endpoint: http://localhost:${PORT}/dev/graphql`);
		});
	} catch (error) {
		console.error("Error starting server:", error);
		process.exit(1);
	}
}

startServer();
