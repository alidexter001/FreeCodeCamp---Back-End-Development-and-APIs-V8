// index.js
// where your Node app starts

// init project
var express = require('express');
var app = express();

// enable CORS (https://en.wikipedia.org/wiki/Cross-origin_resource_sharing)
// so that your API is remotely testable by FCC
var cors = require('cors');
app.use(cors({optionsSuccessStatus: 200})); // some legacy browsers choke on 204

// http://expressjs.com/en/starter/static-files.html
app.use(express.static('public'));

// http://expressjs.com/en/starter/basic-routing.html
app.get('/', function (req, res) {
  res.sendFile(__dirname + '/views/index.html');
});

// your first API endpoint...
app.get('/api/hello', function (req, res) {
  res.json({greeting: 'hello API'});
});

// Timestamp Microservice endpoint
// GET /api/:date_string?
// date_string is optional. When omitted, returns the current time.
// A numeric date_string is treated as a Unix timestamp (milliseconds).
// Otherwise it is parsed with new Date(date_string) as a GMT date.
app.get('/api/:date_string?', function (req, res) {
  var dateString = req.params.date_string;
  var date;

  if (dateString === undefined) {
    // No date provided -> current time
    date = new Date();
  } else if (/^\d+$/.test(dateString)) {
    // Numeric input -> treat as Unix timestamp (milliseconds)
    date = new Date(parseInt(dateString, 10));
  } else {
    // String input -> parse with new Date() as a GMT date
    date = new Date(dateString);
  }

  if (isNaN(date.getTime())) {
    // Invalid date
    res.json({unix: null, utc: 'Invalid Date'});
  } else {
    res.json({unix: date.getTime(), utc: date.toUTCString()});
  }
});

// Listen on port set in environment variable or default to 3000
var listener = app.listen(process.env.PORT || 3000, function () {
  console.log('Your app is listening on port ' + listener.address().port);
});
