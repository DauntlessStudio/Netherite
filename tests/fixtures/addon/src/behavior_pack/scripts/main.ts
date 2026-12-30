// Intentionally has no @minecraft/* imports so the fixture builds without npm packages.
declare const $DEVELOPMENT: boolean;

function main(): void {
    console.log("Loaded fixture");

    if ($DEVELOPMENT) {
        console.log("DEVELOPMENT_ONLY_MARKER");
    }
}

main();
