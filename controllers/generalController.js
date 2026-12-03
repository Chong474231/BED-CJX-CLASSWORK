function getHome(req, res) {
    res.send('Welcome to the Book Category API');
}

function getCategories(req, res) {
    res.json([
        { id: 1, name: 'Fiction' },
        { id: 2, name: 'Non-Fiction' },
        { id: 3, name: 'Biography' }
    ]);
}

function getAbout(req, res) {
    res.send('I am a Year 1 IT student at Ngee Ann Polytechnic.');
}

module.exports = {
    getHome,
    getCategories,
    getAbout
};