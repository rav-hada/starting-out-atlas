/** Whether the reader form is connected (docs/feedback.md): a build with the robot check's site key has it, else every
 * "Report an error" entry point stays off the page rather than leading to a form that cannot send. Outside Vite (scripts) it is off. */
export const FEEDBACK_ON = Boolean(import.meta.env?.PUBLIC_TURNSTILE_SITE_KEY);
