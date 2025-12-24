# 📱 Cómo Guardar la Imagen del QR

## Opción 1: Guardar Manualmente (Recomendado)

1. **Descarga la imagen del QR** que te mostré (la que tiene el borde naranja-rosa-morado)
2. **Renómbrala** a: `qr-payment.png`
3. **Guárdala** en: `sopachuy-app/public/qr-payment.png`

## Opción 2: Desde el Chat

Si tienes la imagen en el chat:
1. Haz clic derecho sobre la imagen
2. Selecciona "Guardar imagen como..."
3. Navega a: `sopachuy-app/public/`
4. Guárdala con el nombre: `qr-payment.png`

## ✅ Verificar que Funciona

1. Guarda la imagen en `public/qr-payment.png`
2. Refresca el navegador (F5)
3. Crea un pedido y selecciona "Pago con QR"
4. Deberías ver tu QR personalizado con el borde colorido

## 🔄 Mientras Tanto

El sistema mostrará un QR temporal generado automáticamente hasta que guardes tu imagen personalizada.

## 📍 Ubicación Exacta

```
sopachuy-app/
  └── public/
      └── qr-payment.png  ← Guarda tu imagen aquí
```

## ⚠️ Importante

- El nombre debe ser exactamente: `qr-payment.png` (todo en minúsculas)
- Debe estar en la carpeta `public/` (no en `src/`)
- Formato: PNG
- Tamaño recomendado: 512x512 píxeles o mayor

## 🎨 Tu Imagen Debe Tener

- Borde degradado (naranja → rosa → morado)
- Fondo blanco
- Código QR en el centro
- Bordes redondeados (opcional, el CSS ya los agrega)
