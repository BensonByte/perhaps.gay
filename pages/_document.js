import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Open+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=Source+Sans+Pro:wght@400;600;700&family=Gochi+Hand&family=Lato:wght@400;700&family=Raleway:wght@400;500;700&family=Oswald:wght@400;500;700&family=Nunito:wght@400;500;700&family=Merriweather:wght@400;700&family=Ubuntu:wght@400;500;700&family=Quicksand:wght@400;500;700&family=Josefin+Sans:wght@400;500;700&family=Pacifico&family=Dancing+Script:wght@400;700&family=Comfortaa:wght@400;700&family=Righteous&display=swap"
          rel="stylesheet"
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
