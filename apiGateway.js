// apiGateway.js
const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const cors = require('cors');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const movieProtoPath = 'movie.proto';
const tvShowProtoPath = 'tvShow.proto';
const resolvers = require('./resolvers');
const typeDefs = require('fs').readFileSync('./schema.gql', 'utf8');
const app = express();
app.use(express.json());
const movieProtoDefinition = protoLoader.loadSync(movieProtoPath, {
keepCase: true,
longs: String,
enums: String,
defaults: true,
oneofs: true,
});
const tvShowProtoDefinition = protoLoader.loadSync(tvShowProtoPath, {
keepCase: true,
longs: String,
enums: String,
defaults: true,
oneofs: true,
});
const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;
const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;
const server = new ApolloServer({ typeDefs, resolvers });
server.start().then(() => {
app.use('/graphql',
cors(),
express.json(),
expressMiddleware(server),
);
});
app.get('/movies', (req, res) => {
const client = new movieProto.MovieService('localhost:50051',
grpc.credentials.createInsecure());
client.searchMovies({}, (err, response) => {
if (err) {
res.status(500).send(err);
} else {
res.json(response.movies);
}
});
});
app.get('/movies/:id', (req, res) => {
const client = new movieProto.MovieService('localhost:50051',
grpc.credentials.createInsecure());
const id = req.params.id;
client.getMovie({ movie_id: id }, (err, response) => {
if (err) {
res.status(500).send(err);
} else {
res.json(response.movie);
}
});
});

app.post('/movies', (req, res) => {
const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
client.createMovie({ title: req.body.title, description: req.body.description }, (err, response) => {
if (err) res.status(500).send(err);
else res.json(response);
});
});

app.put('/movies/:id', (req, res) => {
const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
client.updateMovie({ id: req.params.id, title: req.body.title, description: req.body.description }, (err, response) => {
if (err) res.status(500).send(err);
else res.json(response);
});
});

app.delete('/movies/:id', (req, res) => {
const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
client.deleteMovie({ id: req.params.id }, (err, response) => {
if (err) res.status(500).send(err);
else res.json(response);
});
});

app.get('/tvshows', (req, res) => {
const client = new tvShowProto.TVShowService('localhost:50052',
grpc.credentials.createInsecure());
client.searchTvshows({}, (err, response) => {
if (err) {
res.status(500).send(err);
} else {
res.json(response.tv_shows);
}
});
});
app.get('/tvshows/:id', (req, res) => {
const client = new tvShowProto.TVShowService('localhost:50052',
grpc.credentials.createInsecure());
const id = req.params.id;
client.getTvshow({ tv_show_id: id }, (err, response) => {
if (err) {
res.status(500).send(err);
} else {
res.json(response.tv_show);
}
});
});

app.post('/tvshows', (req, res) => {
const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
client.createTvshow({ title: req.body.title, description: req.body.description }, (err, response) => {
if (err) res.status(500).send(err);
else res.json(response);
});
});

app.put('/tvshows/:id', (req, res) => {
const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
client.updateTvshow({ id: req.params.id, title: req.body.title, description: req.body.description }, (err, response) => {
if (err) res.status(500).send(err);
else res.json(response);
});
});

app.delete('/tvshows/:id', (req, res) => {
const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
client.deleteTvshow({ id: req.params.id }, (err, response) => {
if (err) res.status(500).send(err);
else res.json(response);
});
});

// Démarrer l'application Express
const port = 3000;
app.listen(port, () => {
console.log(`API Gateway running on the port ${port}`);
});
