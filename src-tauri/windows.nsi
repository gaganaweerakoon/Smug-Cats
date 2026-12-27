; Per-user installation. Only remove files installed by this package.
Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!define APP "Smug Cats"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SmugCats"
!define BUILD "target\x86_64-pc-windows-gnu\release"
!define MUI_ICON "icons\icon.ico"
!define MUI_UNICON "icons\icon.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\Smug Cats.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Play Smug Cats"
!define MUI_FINISHPAGE_TEXT "Smug Cats is installed. The game uses Microsoft Edge WebView2 and includes all artwork, music and levels for offline play.$\r$\n$\r$\nPress F1 for controls and F11 to toggle full screen."
Name "${APP}"
OutFile "..\windows\Smug-Cats-Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Smug Cats"
SetCompressor /SOLID lzma
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APP}"
VIAddVersionKey "FileDescription" "Smug Cats for Windows"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "Smug Cats"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Smug Cats requires 64-bit Windows."
    Abort
  ${EndIf}
FunctionEnd

Section "Smug Cats"
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  File "/oname=Smug Cats.exe" "${BUILD}\smug-cats.exe"
  File "${BUILD}\WebView2Loader.dll"
  File "..\windows\Readme.txt"
  File "..\windows\Notices.txt"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\Smug Cats.lnk" "$INSTDIR\Smug Cats.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Smug Cats.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  Delete "$SMPROGRAMS\Smug Cats.lnk"
  Delete "$INSTDIR\Smug Cats.exe"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\Readme.txt"
  Delete "$INSTDIR\Notices.txt"
  Delete "$INSTDIR\Uninstall.exe"
  DeleteRegKey HKCU "${KEY}"
  RMDir "$INSTDIR"
SectionEnd
