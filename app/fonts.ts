import localFont from "next/font/local";

export const montserrat = localFont({
    src: [
        {
            path: "../public/fonts/static/Montserrat-Regular.ttf",
            weight: "400",
            style: "normal",
        },
        {
            path: "../public/fonts/static/Montserrat-Italic.ttf",
            weight: "400",
            style: "italic",
        },
        {
            path: "../public/fonts/static/Montserrat-Bold.ttf",
            weight: "700",
            style: "normal",
        },
        {
            path: "../public/fonts/static/Montserrat-BoldItalic.ttf",
            weight: "700",
            style: "italic",
        },
    ],
    variable: "--font-montserrat",
    display: "swap",
});
