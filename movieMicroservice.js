// movieMicroservice.js
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/microservices').then(() => {
  console.log('Connected to MongoDB for Movies');
}).catch(err => {
  console.error('Failed to connect to MongoDB:', err);
});

// Define Movie Schema
const movieSchema = new mongoose.Schema({
  title: String,
  description: String,
});
const Movie = mongoose.model('Movie', movieSchema);

const movieProtoPath = 'movie.proto';
const movieProtoDefinition = protoLoader.loadSync(movieProtoPath, {
keepCase: true,
longs: String,
enums: String,
defaults: true,
oneofs: true,
});
const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;

const movieService = {
getMovie: async (call, callback) => {
try {
const movie = await Movie.findById(call.request.movie_id);
if (movie) {
callback(null, { movie: { id: movie._id.toString(), title: movie.title, description: movie.description } });
} else {
callback({ code: grpc.status.NOT_FOUND, details: 'Movie not found' });
}
} catch (err) {
callback({ code: grpc.status.INTERNAL, details: 'Database error' });
}
},
searchMovies: async (call, callback) => {
try {
const movies = await Movie.find({});
const formattedMovies = movies.map(m => ({ id: m._id.toString(), title: m.title, description: m.description }));
callback(null, { movies: formattedMovies });
} catch (err) {
callback({ code: grpc.status.INTERNAL, details: 'Database error' });
}
},
createMovie: async (call, callback) => {
try {
const movie = new Movie({ title: call.request.title, description: call.request.description });
await movie.save();
callback(null, { id: movie._id.toString(), title: movie.title, description: movie.description });
} catch (err) {
callback({ code: grpc.status.INTERNAL, details: 'Database error' });
}
},
updateMovie: async (call, callback) => {
try {
const movie = await Movie.findByIdAndUpdate(
call.request.id,
{ title: call.request.title, description: call.request.description },
{ new: true }
);
if (movie) {
callback(null, { id: movie._id.toString(), title: movie.title, description: movie.description });
} else {
callback({ code: grpc.status.NOT_FOUND, details: 'Movie not found' });
}
} catch (err) {
callback({ code: grpc.status.INTERNAL, details: 'Database error' });
}
},
deleteMovie: async (call, callback) => {
try {
const result = await Movie.findByIdAndDelete(call.request.id);
if (result) {
callback(null, { success: true });
} else {
callback({ code: grpc.status.NOT_FOUND, details: 'Movie not found' });
}
} catch (err) {
callback({ code: grpc.status.INTERNAL, details: 'Database error' });
}
},
};

const server = new grpc.Server();
server.addService(movieProto.MovieService.service, movieService);
const port = 50051;
server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(),
(err, port) => {
if (err) {
console.error('Server Link Failed:', err);
return;
}
console.log(`The server is running on the port ${port}`);
});
console.log(`Microservice of movies running on the port ${port}`);