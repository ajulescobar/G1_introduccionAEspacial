# Introducción al análisis espacial del territorio

Herramienta de aula (HTML, CSS, JavaScript) para la Especialización en Paz y Desarrollo Territorial, CUN. Recorre conceptos de análisis espacial con el caso de Buenaventura (paro cívico de 2017).

Docente: Andrés Julián Escobar Cardona · [andres_escobar@cun.edu.co](mailto:andres_escobar@cun.edu.co)

## Cómo abrirla

Es un sitio estático. Los GeoJSON se cargan con `fetch`, así que **no abras `index.html` con doble clic**. Usa una de estas vías:

### GitHub Pages (recomendado en clase)

Tras publicar el repositorio:

1. GitHub → **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: `main`, carpeta `/ (root)`
4. La URL queda: `https://USUARIO.github.io/NOMBRE-DEL-REPO/`

### En el computador

En esta carpeta:

```bash
python -m http.server 8765
```

Luego abre `http://127.0.0.1:8765/`

## Contenido

| Archivo | Uso |
| --- | --- |
| `index.html` | Portada, caso y visor |
| `app.css` | Estilos |
| `app.js` | Recorrido, taller y mapa |
| `mpios.json` | Municipios DANE (Marco Geoestadístico, simplificado) |
| `dptos.json` | Departamentos (referencia) |

Leaflet, Turf y Proj4 se cargan desde CDN. El mapa base es Esri World Imagery. Las mediciones de área y distancia usan MAGNA-SIRGAS Origen-Nacional (EPSG:9377).
