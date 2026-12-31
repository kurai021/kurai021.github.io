Live Linux machine — runtime notes
===================================

This folder holds a genuine, browser-local x86 virtual machine used by the
optional "Machine" section of this site. Nothing here runs until a visitor
presses "Boot Linux".

Files
-----
libv86.js            v86 emulator (WebAssembly loader + JS runtime)
v86.wasm             v86 WebAssembly CPU / machine core
LICENSE-v86.txt      v86 licence (BSD-2-Clause)
bios/seabios.bin     SeaBIOS (x86 firmware)
bios/vgabios.bin     VGA BIOS
linux.iso            Bootable Buildroot Linux 2.6.34.14 i686 image

How it is used
--------------
The page loads /machine/libv86.js on demand, then starts v86 with:

  memory_size:    32 MB
  vga_memory_size: 1 MB (no graphical output is shown)
  bios / vga_bios: the two BIOS files above
  cdrom:          linux.iso
  network:        none (no network adapter is configured)
  serial output:  serial0-output-byte listener -> styled <pre>
  input:          serial0_send() from the page's own text input

The guest boots to a "login:" prompt, signs in as root (no password on this
image), and offers a BusyBox shell over the serial console. The page strips
ANSI escape sequences before display. The machine is stopped and its memory
released when the visitor presses "Stop machine" or navigates away.

Privacy and safety
------------------
All CPU emulation happens locally in the browser tab via WebAssembly. The
guest has no network adapter, no host filesystem access and no persistent
storage. Commands typed are sent only to the local emulated serial port.

Cost
----
About 8.15 MB is downloaded on demand (libv86.js 0.36 MB, v86.wasm 1.96 MB,
BIOS files 0.17 MB, linux.iso 5.67 MB). None of it is loaded on first page
view.

Credits and licences
--------------------
- v86 — Copyright (c) Fabian Hemmer and contributors, BSD-2-Clause.
  https://github.com/copy/v86 — see LICENSE-v86.txt.
- Linux kernel 2.6.34.14 — Copyright its authors, GPL-2.0.
- Buildroot image — includes the Linux kernel and BusyBox; BusyBox is
  GPL-2.0. Source for the components is available from their respective
  upstream projects (kernel.org, busybox.net, buildroot.org).

Known limits
------------
- Serial console only; there is no VGA screen.
- Pentium III-class x86 emulation; slower on phones and low-power devices.
- No network inside the guest.
- First boot takes a few seconds in a desktop browser; a 30 second timeout
  reports an error if the machine cannot start.
