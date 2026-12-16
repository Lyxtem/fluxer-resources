# Fluxer Resources

Wiki comunitaria y **no oficial** de recursos de [Fluxer](https://fluxer.com/): básicos, enlaces oficiales, bots, herramientas, self-hosting y moderación, con buscador. Al estilo de las wikis de recursos que la comunidad ya conoce, pero para Fluxer.

Creada por **Lyxtem**. No está afiliada a Fluxer Platform AB ni avalada por ella. Fluxer y su logo son marcas de Fluxer Platform AB; el uso del nombre sigue su [política de marca](https://fluxer.com/trademark): hablar de Fluxer y enlazarlo está permitido sin pedir permiso, presentarse como oficial no.

## Cómo funciona

Sitio estático sin build ni dependencias: `index.html` + `assets/`. Los recursos viven en [`assets/data.js`](assets/data.js) y el buscador filtra en el navegador. Se puede servir desde cualquier hosting estático (GitHub Pages, Cloudflare Pages, nginx).

Para verlo en local:

```sh
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Aportar un recurso

1. Abre un issue con la plantilla «Nuevo recurso» o manda un pull request editando `assets/data.js`.
2. Cada recurso lleva: título, categoría, tipo (`Oficial` o `Comunidad`), URL, descripción de una o dos frases y etiquetas.
3. Los recursos oficiales enlazan siempre a la fuente oficial. Los de la comunidad se marcan como `Comunidad` y deben ser proyectos reales y mantenidos, sin enlaces de afiliado ni acortadores.
4. Nada de tokens, invitaciones privadas ni contenido que viole las normas de la comunidad de Fluxer.

## Categorías

- **Básicos**: qué es Fluxer, quién lo hace, licencia y gobernanza.
- **Enlaces oficiales**: docs, código, Feedback, seguridad, marca y prensa.
- **Bots**: crearlos, invitarlos y programarlos.
- **Herramientas**: librerías y utilidades, oficiales o de la comunidad.
- **Self-hosting**: correr tu propia instancia.
- **Moderación**: roles, permisos y reportes.

## Licencia

El código de este sitio es MIT. Los textos de la wiki son CC BY 4.0. Los enlaces apuntan a contenido de sus respectivos autores; el código de Fluxer es AGPL-3.0-or-later y su arte CC BY-SA 4.0.
