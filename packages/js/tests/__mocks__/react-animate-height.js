import { useEffect } from "@wordpress/element";

// Test stub: renders children immediately and fires onHeightAnimationEnd, so reveal effects run without animations.
const AnimateHeight = ( { children, onHeightAnimationEnd } ) => {
	useEffect( () => onHeightAnimationEnd?.() );
	return children;
};

export default AnimateHeight;
