// tvShowMicroservice.js
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/microservices').then(() => {
  console.log('Connected to MongoDB for TV Shows');
}).catch(err => {
  console.error('Failed to connect to MongoDB:', err);
});

// Define TVShow Schema
const tvShowSchema = new mongoose.Schema({
  title: String,
  description: String,
});
const TVShow = mongoose.model('TVShow', tvShowSchema);

const tvShowProtoPath = 'tvShow.proto';
const tvShowProtoDefinition = protoLoader.loadSync(tvShowProtoPath, {
keepCase: true,
longs: String,
enums: String,
defaults: true,
oneofs: true,
});
const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

const tvShowService = {
getTvshow: async (call, callback) => {
try {
const tv_show = await TVShow.findById(call.request.tv_show_id);
if (tv_show) {
callback(null, { tv_show: { id: tv_show._id.toString(), title: tv_show.title, description: tv_show.description } });
} else {
callback({ code: grpc.status.NOT_FOUND, details: 'TV Show not found' });
}
} catch (err) {
callback({ code: grpc.status.INTERNAL, details: 'Database error' });
}
},
searchTvshows: async (call, callback) => {
try {
const tv_shows = await TVShow.find({});
const formattedTvShows = tv_shows.map(t => ({ id: t._id.toString(), title: t.title, description: t.description }));
callback(null, { tv_shows: formattedTvShows });
} catch (err) {
callback({ code: grpc.status.INTERNAL, details: 'Database error' });
}
},
createTvshow: async (call, callback) => {
try {
const tv_show = new TVShow({ title: call.request.title, description: call.request.description });
await tv_show.save();
callback(null, { id: tv_show._id.toString(), title: tv_show.title, description: tv_show.description });
} catch (err) {
callback({ code: grpc.status.INTERNAL, details: 'Database error' });
}
},
updateTvshow: async (call, callback) => {
try {
const tv_show = await TVShow.findByIdAndUpdate(
call.request.id,
{ title: call.request.title, description: call.request.description },
{ new: true }
);
if (tv_show) {
callback(null, { id: tv_show._id.toString(), title: tv_show.title, description: tv_show.description });
} else {
callback({ code: grpc.status.NOT_FOUND, details: 'TV Show not found' });
}
} catch (err) {
callback({ code: grpc.status.INTERNAL, details: 'Database error' });
}
},
deleteTvshow: async (call, callback) => {
try {
const result = await TVShow.findByIdAndDelete(call.request.id);
if (result) {
callback(null, { success: true });
} else {
callback({ code: grpc.status.NOT_FOUND, details: 'TV Show not found' });
}
} catch (err) {
callback({ code: grpc.status.INTERNAL, details: 'Database error' });
}
},
};

const server = new grpc.Server();
server.addService(tvShowProto.TVShowService.service, tvShowService);
const port = 50052;
server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(),
(err, port) => {
if (err) {
console.error('Server Link Failed:', err);
return;
}
console.log(`The server is running on the port ${port}`);
});
console.log(`TV show microservice running on the port ${port}`);