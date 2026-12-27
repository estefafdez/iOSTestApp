# Probar la app en el Mac con Appium 4

Nada de esto se ha ejecutado todavía en un Mac. El primer objetivo es comprobar
si el driver mac2 ve una compilación de la app con Mac Catalyst.

## 0. Qué hace falta

- macOS con Xcode instalado desde la App Store, abierto una vez para que termine
  de instalar sus componentes.
- Node 22.18 o superior. Se comprueba con `node --version`. Si falta o es más
  antiguo:

```bash
brew install node@22
```

## 1. Instalar Appium 4 y el driver

```bash
npm install -g appium@4.1.0
appium driver install mac2
appium driver list --installed
```

`mac2` tiene que aparecer en la lista. Si no aparece, la sesión fallará.

## 2. Dar permiso de Accesibilidad a Xcode Helper

```bash
open /Applications/Xcode.app/Contents/Developer/Platforms/MacOSX.platform/Developer/Library/Xcode/Agents/
```

Arrastra `Xcode Helper` a Ajustes del Sistema > Privacidad y seguridad >
Accesibilidad y actívalo. Sin ese permiso la sesión se abre y no ve ningún
elemento.

## 3. Añadir el destino Mac Catalyst

En Xcode, con `TestApp.xcodeproj` abierto: target `TestApp` > General >
Supported Destinations > `+` > Mac (Mac Catalyst). Si Xcode pide subir el mínimo
de iOS, acepta: Catalyst necesita iOS 13 o superior y el proyecto está en 12.

## 4. Compilar la app para el Mac

Desde la terminal, en la raíz del repositorio:

```bash
xcodebuild -project TestApp.xcodeproj -scheme TestApp \
  -destination 'platform=macOS,variant=Mac Catalyst' \
  -derivedDataPath DerivedData CODE_SIGNING_ALLOWED=NO build
```

La app queda en `DerivedData/Build/Products/Debug-maccatalyst/TestApp.app`.
Compilar desde Xcode con el destino "My Mac" hace lo mismo.

## 5. Arrancar el servidor de Appium

```bash
appium
```

Déjalo corriendo en esa terminal.

## 6. Comprobar que el driver ve la app

En otra terminal, con la app cerrada (el driver la abre él):

```bash
cd desktop-appium
npm install
node scripts/page-source.ts
```

Escribe `page-source.xml` con el árbol de elementos de la app. Si ese fichero
tiene elementos, el driver ve la app.

Si macOS pide permiso de automatización la primera vez,
`automationmodetool enable-automationmode-without-authentication` quita el aviso.

## 7. Lanzar las cuatro combinaciones

```bash
npm test
LOCATORS=label npm test
APP_LANGUAGE=en npm test
LOCATORS=label APP_LANGUAGE=en npm test
```

## 8. Qué hace falta de vuelta

- El `page-source.xml`, o la salida del script.
- La salida de los cuatro comandos, tal cual.
- Tres capturas: la app abierta, el Accessibility Inspector de Xcode sobre un
  campo del formulario y el Appium Inspector si lo abres.

## Qué está comprobado y qué no

Comprobado antes de abrir el PR: Appium 4.1.0 y appium-mac2-driver 5.7.0 son las
versiones actuales, la documentación del driver dice que mac2 5.x necesita
Appium 4, que Xcode Helper necesita el permiso de Accesibilidad y que
`automationmodetool` quita el aviso de automatización.

Sin comprobar, porque no hay ningún Mac donde se escribió esto: que el driver
maneje bien una compilación de Catalyst, que `-AppleLanguages` cambie el idioma
de la app, que la línea de `xcodebuild` funcione con este proyecto tal y como
está, y la propia suite. Para eso están los pasos 6 y 7.
