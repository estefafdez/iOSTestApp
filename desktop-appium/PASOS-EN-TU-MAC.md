# Probar la app en el Mac con Appium 4

Comprobación de diez minutos antes de escribir nada: si el driver mac2 ve bien la
app compilada para el Mac y qué árbol de elementos saca.

## 1. Preparar el Mac (una vez)

```bash
npm install -g appium@4.1.0
appium driver install mac2
appium driver list --installed
```

Tiene que aparecer `mac2`. Si no aparece, la sesión fallará.

Permiso de Accesibilidad para Xcode Helper:

1. Abre Finder en `/Applications/Xcode.app/Contents/Developer/Platforms/MacOSX.platform/Developer/Library/Xcode/Agents/`
2. Ajustes del Sistema > Privacidad y seguridad > Accesibilidad.
3. Arrastra `Xcode Helper` a la lista y déjalo activado.

Si macOS saca el aviso de automatización al abrir la sesión:

```bash
automationmodetool enable-automationmode-without-authentication
```

## 2. Compilar la app para el Mac

En Xcode, con `TestApp.xcodeproj` abierto:

1. Target `TestApp` > General > *Supported Destinations* > `+` > Mac (Mac Catalyst).
2. Si pide subir el mínimo de iOS, acepta: Catalyst necesita iOS 13 o superior.
3. Destino "My Mac" y compilar (Cmd+R). Comprueba que abre la ventana y se llega
   al formulario.

## 3. Lanzar la comprobación

En una terminal:

```bash
cd desktop-appium
npm install
```

En otra, deja el servidor arrancado:

```bash
appium
```

Con la app cerrada (el driver la abre él):

```bash
node scripts/page-source.ts
```

Escribe `page-source.xml` con el árbol de elementos. Si sale, prueba las cuatro
combinaciones:

```bash
npm test
LOCATORS=label npm test
APP_LANGUAGE=en npm test
LOCATORS=label APP_LANGUAGE=en npm test
```

## 4. Qué hace falta de vuelta

- El `page-source.xml`, o la salida del script.
- La salida de los cuatro `npm test`, tal cual, con lo que pase y lo que falle.
- Tres capturas: la app abierta, el Accessibility Inspector de Xcode sobre el
  campo del formulario y el Appium Inspector si lo abres.
