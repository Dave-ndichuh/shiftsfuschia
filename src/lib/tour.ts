'use client';

import introJs from 'intro.js';

let tourIsRunning = false;

export const tourOptions = {
    steps: [
        {
            element: '[data-tour="step-1"]',
            title: 'Welcome to Active Shifts!',
            intro: 'This tour will walk you through the core features of the platform from the perspective of an Agency, a Worker, and a Client.',
            position: 'bottom'
        },
        {
            element: '[data-tour="step-2"]',
            title: 'Sign Up Your Agency',
            intro: 'Everything starts with an agency. Let\'s create a new agency account. Fill in these details to get started.',
            position: 'top'
        },
        {
            element: '[data-tour="step-2-next"]',
            intro: 'Click "Next" to enter your agency\'s information.',
            position: 'top'
        },
        {
            element: '[data-tour="step-2-submit"]',
            intro: 'Now click "Create Account" to finish signing up.',
            position: 'top'
        },
        {
            element: '[data-tour="step-3"]',
            title: 'Client Management',
            intro: 'This is the client management portal. Let\'s add a new client who will need workers.',
            position: 'bottom'
        },
        {
            element: '[data-tour="step-4"]',
            title: 'Worker Management',
            intro: 'Great! Now let\'s onboard a new worker. We\'ll invite them to the platform so they can be assigned to tasks.',
            position: 'bottom'
        },
        {
            element: '[data-tour="step-5"]',
            title: 'Task Scheduling',
            intro: 'Here\'s where the magic happens. Let\'s create a task for your client and use the AI Agent to assign the best worker.',
            position: 'bottom'
        },
        {
            element: '[data-tour="step-6"]',
            title: 'Worker Portal',
            intro: 'The worker has been assigned. Let\'s switch to the worker\'s view to see their schedule and track their time.',
            position: 'bottom'
        },
        {
            element: '[data-tour="step-7"]',
            title: 'Time Tracking',
            intro: 'The worker sees their assigned task. They can clock in here to start their shift. When they\'re done, they clock out, which automatically creates a timesheet.',
            position: 'bottom'
        },
        {
            element: '[data-tour="step-8"]',
            title: 'Billing & Invoicing',
            intro: 'Back in the agency portal, the completed timesheet is now ready for billing. Let\'s generate an invoice for the client.',
            position: 'right'
        },
        {
            element: '[data-tour="step-9"]',
            title: 'Tour Complete!',
            intro: 'And that\'s the full cycle! From onboarding to invoicing, Active Shifts streamlines the entire process. Feel free to explore the platform further.',
            position: 'bottom'
        }
    ],
    initialStep: 0,
    options: {
        showProgress: true,
        showBullets: false,
        exitOnOverlayClick: false,
        disableInteraction: true,
        tooltipClass: 'custom-tooltip-class',
    },
};

export const startTour = () => {
    tourIsRunning = true;
    if (window.location.pathname !== '/signup') {
        window.location.href = '/signup';
    } else {
        introJs().setOptions(tourOptions).start();
    }
};

export const isTourRunning = () => {
    if (typeof window !== 'undefined') {
        return !!localStorage.getItem('tour-is-running');
    }
    return false;
}

export const endTour = () => {
    tourIsRunning = false;
    if (typeof window !== 'undefined') {
       localStorage.removeItem('tour-is-running');
    }
}

if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        if (isTourRunning()) {
            startTour();
        }
    });
}
