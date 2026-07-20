require('jsdom').env('', function(err, window) {
    if (err) {
        console.error(err);
        return;
    }
});
