

const path = require("path");
const { app, BrowserWindow, ipcMain, session } = require("electron");

let mainWindow = null;
let meetWin = null; 


app.commandLine.appendSwitch("ignore-certificate-errors", "true");
app.commandLine.appendSwitch("allow-insecure-localhost", "true");

app.on("certificate-error", (event, webContents, url, error, certificate, callback) => {
  event.preventDefault();
  callback(true);
});

const isDev = process.env.NODE_ENV === "development" || !app.isPackaged;

if (isDev) {
  require("electron-reload")(path.join(__dirname, ".."), {
    electron: require(path.join(__dirname, "..", "node_modules", "electron")),
    hardResetMethod: "exit",
    awaitWriteFinish: true,
    ignored: /node_modules|[/\\]\./,
  });
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    if (["media", "camera", "microphone", "display-capture"].includes(permission)) {
      return callback(true);
    }
    callback(false);
  });

  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

function createMainWindow() {
  if (mainWindow) {
    mainWindow.close();
    mainWindow = null;
  }

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.resolve(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  console.log(" Main window created, preload script injected!");

  if (isDev) {
    mainWindow.loadURL("http://localhost:3000");
   
  } else {
    mainWindow.loadFile(path.join(__dirname, "..", "build", "index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

ipcMain.on("open-meeting", (event, meetingUrl) => {
  console.log(" Opening meeting:", meetingUrl);

  meetWin = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.resolve(__dirname, "preload.js"),
      webSecurity: false,
      allowRunningInsecureContent: true,
    },
  });

  meetWin.loadURL(meetingUrl);
 

  meetWin.webContents.on("did-fail-load", (event, code, description) => {
    console.error(" Failed to load meeting:", code, description);
  });

  meetWin.webContents.on("did-navigate", (event, newUrl) => {
    console.log(" Navigated to:", newUrl);

    const isJitsi = newUrl.includes("https://quickmeet.inoesis.com/");
    const isStillInRoom = /\/[a-zA-Z0-9]+$/.test(newUrl);

    if (isJitsi && !isStillInRoom) {
      console.log(" Left the meeting. Redirecting...");
      meetWin.loadURL("http://localhost:3000");
    }
  });

  event.reply("meeting-opened", { success: true, message: "Meeting opened successfully!" });
});

ipcMain.handle("open-meeting-async", async (event, meetingUrl) => {
  try {
    meetWin = new BrowserWindow({
      width: 1280,
      height: 800,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        preload: path.resolve(__dirname, "preload.js"),
        webSecurity: false,
        allowRunningInsecureContent: true,
      },
    });

    await meetWin.loadURL(meetingUrl);
    return { success: true, message: "Meeting opened successfully!" };
  } catch (error) {
    console.error(" Async open error:", error);
    return { success: false, error: error.message };
  }
});


ipcMain.on("leave-meeting", () => {
  console.log(" Received 'leave-meeting' from preload script");

  if (meetWin && !meetWin.isDestroyed()) {
    meetWin.loadURL("http://localhost:3000"); 
  }
});

ipcMain.on("test-channel", (event, message) => {
  console.log(" Received from renderer:", message);
  event.reply("test-reply", " Hello from Electron main process!");
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
