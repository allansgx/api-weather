import React, { useEffect, useRef } from 'react'
import Lottie from 'lottie-react';
import PropTypes from 'prop-types';

export function LottieFile({ animationData, isStopped = false, isPaused = false, height = 80, width = 80 }) {
    const lottieRef = useRef(null)

    useEffect(() => {
        const animation = lottieRef.current
        if (!animation) return

        if (isStopped) animation.stop()
        else if (isPaused) animation.pause()
        else animation.play()
    }, [isStopped, isPaused])

    return (
        <Lottie
            lottieRef={lottieRef}
            animationData={animationData}
            loop
            autoplay={!isStopped && !isPaused}
            rendererSettings={{ preserveAspectRatio: 'xMidYMid slice' }}
            style={{ height, width }}
        />
    )
}

LottieFile.propTypes = {
    animationData: PropTypes.instanceOf(Object).isRequired,
    isStopped: PropTypes.bool,
    isPaused: PropTypes.bool,
    height: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.number
    ]),
    width: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.number
    ])
}
