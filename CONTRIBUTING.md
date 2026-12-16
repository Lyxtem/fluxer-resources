# Contribuir a Fluxer Resources

Gracias por querer sumar. Esta wiki es neutral y comunitaria: no es vitrina de ningún proyecto, instancia ni fork. Los recursos se aceptan por utilidad, no por cercanía con quien los propone.

## Proponer un recurso

Usa la plantilla de issue «Nuevo recurso» o edita `assets/data.js` en un pull request.

Formato de cada entrada:

```js
{ title: "Nombre claro", category: "bots", kind: "Comunidad",
  url: "https://ejemplo.com/recurso",
  desc: "Una o dos frases que digan qué es y para quién sirve.",
  tags: ["palabra", "clave"] }
```

Categorías válidas: `basicos`, `oficiales`, `bots`, `herramientas`, `selfhosting`, `moderacion`.

## Reglas

- `kind: "Oficial"` solo para sitios mantenidos por Fluxer Platform AB. Todo lo demás es `Comunidad`, aunque sea excelente.
- Enlaza a la fuente, no a copias ni a acortadores. Sin enlaces de afiliado.
- Descripciones propias y cortas: no copies textos de las docs oficiales, resúmelos y enlaza.
- Nada de tokens, invitaciones privadas, selfbots abusivos ni herramientas para saltarse baneos o límites.
- Si un enlace muere o un proyecto se abandona, abre un issue para retirarlo.

## Estilo

Español claro y directo. Los nombres propios y términos técnicos se quedan como están (bot, self-hosting, feedback). Si aportas en inglés, se traduce al integrar.
