// Stub for @wordpress/private-apis: implements lock/unlock so packages that call
// __dangerousOptInToUnstableAPIsOnlyForCoreModules can run in Jest without the
// full WordPress bootstrap (which would normally register the lock targets).
const lockedObjects = new WeakMap();

module.exports = {
	__dangerousOptInToUnstableAPIsOnlyForCoreModules: () => ( {
		lock: ( object, privateData ) => {
			lockedObjects.set( object, privateData );
		},
		unlock: ( object ) => lockedObjects.get( object ) ?? {},
	} ),
};
