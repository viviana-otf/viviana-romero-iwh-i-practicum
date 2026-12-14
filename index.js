require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// * Please DO NOT INCLUDE the private app access token in your repo. Don't do this practicum in your normal account.
// The token and the custom object type ID are read from the .env file (ignored by git).
const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;
const PETS_OBJECT_TYPE = process.env.PETS_OBJECT_TYPE; // e.g. 2-12345678

const PETS_URL = `https://api.hubapi.com/crm/v3/objects/${PETS_OBJECT_TYPE}`;
const PET_PROPERTIES = ['name', 'species', 'age'];

const headers = {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json'
};

// ROUTE 1 - Homepage: get all Pets records and render them in a table
app.get('/', async (req, res) => {
    try {
        const resp = await axios.get(PETS_URL, {
            headers,
            params: { properties: PET_PROPERTIES.join(','), limit: 100 }
        });
        const data = resp.data.results;
        res.render('homepage', { title: 'Pets | Integrating With HubSpot I Practicum', data });
    } catch (error) {
        console.error(error.response ? error.response.data : error.message);
        res.status(500).send('Error retrieving pets from HubSpot.');
    }
});

// ROUTE 2 - Render the form to create a new Pet
app.get('/update-cobj', (req, res) => {
    res.render('updates', { title: 'Update Custom Object Form | Integrating With HubSpot I Practicum' });
});

// ROUTE 3 - Create a new Pet record with the form data, then redirect to the homepage
app.post('/update-cobj', async (req, res) => {
    const newPet = {
        properties: {
            name: req.body.name,
            species: req.body.species,
            age: req.body.age
        }
    };

    try {
        await axios.post(PETS_URL, newPet, { headers });
        res.redirect('/');
    } catch (error) {
        console.error(error.response ? error.response.data : error.message);
        res.status(500).send('Error creating the pet in HubSpot.');
    }
});

// * Localhost
app.listen(3000, () => console.log('Listening on http://localhost:3000'));
