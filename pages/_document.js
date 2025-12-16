/**
 * @Author: BensonByte
 * @Date:   12/14/25 01:08:12 C0T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 03:39:47 C0T
 */
import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Sans Serif Fonts */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Open+Sans:wght@400;500;600;700&family=Lato:wght@400;700&family=Poppins:wght@400;500;600;700&family=Nunito:wght@400;500;700&family=Montserrat:wght@400;500;600;700&family=Raleway:wght@400;500;700&family=Ubuntu:wght@400;500;700&family=Quicksand:wght@400;500;700&family=Work+Sans:wght@400;500;700&family=Rubik:wght@400;500;700&family=Mulish:wght@400;600;700&family=Karla:wght@400;500;700&family=Manrope:wght@400;500;700&family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;700&family=Outfit:wght@400;500;700&family=Sora:wght@400;500;700&family=Figtree:wght@400;500;700&family=Lexend:wght@400;500;700&family=Be+Vietnam+Pro:wght@400;500;700&family=Albert+Sans:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        {/* Serif Fonts */}
        <link
          href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&family=Lora:wght@400;500;700&family=PT+Serif:wght@400;700&family=Playfair+Display:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&family=Source+Serif+Pro:wght@400;600;700&family=Crimson+Text:wght@400;600;700&family=Cormorant+Garamond:wght@400;500;700&family=EB+Garamond:wght@400;500;700&family=Spectral:wght@400;500;700&family=Bitter:wght@400;500;700&family=Zilla+Slab:wght@400;500;700&family=Noto+Serif:wght@400;700&family=DM+Serif+Display&family=Fraunces:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        {/* Display & Handwriting Fonts */}
        <link
          href="https://fonts.googleapis.com/css2?family=Righteous&family=Oswald:wght@400;500;700&family=Bebas+Neue&family=Anton&family=Archivo+Black&family=Bowlby+One+SC&family=Bungee&family=Fredoka+One&family=Passion+One&family=Russo+One&family=Teko:wght@400;500;700&family=Titan+One&family=Black+Ops+One&family=Bungee+Shade&family=Monoton&family=Gochi+Hand&family=Caveat:wght@400;700&family=Patrick+Hand&family=Pacifico&family=Dancing+Script:wght@400;700&family=Satisfy&family=Great+Vibes&family=Sacramento&family=Kalam:wght@400;700&family=Indie+Flower&family=Shadows+Into+Light&family=Amatic+SC:wght@400;700&family=Permanent+Marker&family=Architects+Daughter&family=Reenie+Beanie&family=Rock+Salt&family=Homemade+Apple&family=Covered+By+Your+Grace&display=swap"
          rel="stylesheet"
        />
        {/* Rounded & Monospace Fonts */}
        <link
          href="https://fonts.googleapis.com/css2?family=Comfortaa:wght@400;700&family=Varela+Round&family=Nunito+Sans:wght@400;600;700&family=M+PLUS+Rounded+1c:wght@400;500;700&family=Baloo+2:wght@400;500;700&family=Fredoka:wght@400;500;700&family=Roboto+Mono:wght@400;500;700&family=Source+Code+Pro:wght@400;500;700&family=Fira+Code:wght@400;500;700&family=JetBrains+Mono:wght@400;500;700&family=Space+Mono:wght@400;700&family=IBM+Plex+Mono:wght@400;500;700&family=Inconsolata:wght@400;500;700&family=Ubuntu+Mono:wght@400;700&display=swap"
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
