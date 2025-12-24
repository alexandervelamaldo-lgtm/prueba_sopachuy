# 📱 Instrucciones para Agregar el QR de Pago

## Paso 1: Guardar la Imagen del QR

1. Guarda la imagen del QR que te proporcioné con el nombre: **`qr-payment.png`**
2. Colócala en la carpeta: **`sopachuy-app/public/`**

La ruta completa debe ser:
```
sopachuy-app/public/qr-payment.png
```

## Paso 2: Verificar

Una vez guardada la imagen:

1. Abre el sistema: http://localhost:5173
2. Crea un pedido
3. Haz clic en "PAGAR / COBRAR"
4. Selecciona "Pago con QR"
5. Deberías ver tu código QR con el borde degradado (naranja-rosa-morado)

## ✅ Cambios Realizados

- El código ya está actualizado para usar `/qr-payment.png`
- Se agregó un borde degradado bonito (naranja → rosa → morado)
- La imagen se muestra más grande (256x256px)
- El diseño coincide con el estilo de la imagen original

## 🎨 Características del Diseño

- **Borde degradado:** Naranja → Rosa → Morado
- **Fondo blanco:** Para que el QR se vea claro
- **Tamaño:** 256x256 píxeles
- **Bordes redondeados:** Estilo moderno

## 📝 Nota

Si la imagen no aparece después de guardarla:
1. Refresca el navegador (F5)
2. Verifica que el nombre del archivo sea exactamente: `qr-payment.png`
3. Verifica que esté en la carpeta `public/` (no en `src/assets/`)
