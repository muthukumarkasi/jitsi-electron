
import React, { useState } from "react";
import { Copy, Video, CheckCircle, Plus } from "lucide-react";

export default function MeetingPage() {
  const [meetingName, setMeetingName] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showMeetingDetails, setShowMeetingDetails] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const createMeeting = async () => {
    if (!meetingName.trim()) {
      alert("Please enter a meeting name");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        "http://192.168.0.108:8000/quick/create-room/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: meetingName,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const generatedUrl = data;
        setMeetingUrl(generatedUrl);
        setShowMeetingDetails(true);
      } else {
        throw new Error("Failed to create meeting");
      }
    } catch (error) {
      console.error("Error creating meeting:", error);
      alert("Failed to create meeting. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(meetingUrl);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
      const textArea = document.createElement("textarea");
      textArea.value = meetingUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const startMeeting = () => {
    if (window.jitsiElectronSdk) {
      window.jitsiElectronSdk.send("open-meeting", meetingUrl);
    } else {
      console.error("jitsiElectronSdk not available");
      alert("Electron bridge not available. Running in browser?");
    }
  };

  const createNewMeeting = () => {
    setMeetingName("");
    setMeetingUrl("");
    setShowMeetingDetails(false);
    setCopySuccess(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-3 sm:p-6">
      <div className="text-center mb-6 sm:mb-10">
        <div className="flex items-center justify-center mb-3 sm:mb-4">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">
            <img
              src="/download.svg"
              alt="Quick Meet Logo"
              className="w-7 h-7 sm:w-10 sm:h-10"
            />
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent tracking-tight">
          Quick Meet
        </h1>
      </div>

      {!showMeetingDetails ? (
        <div className="w-full max-w-sm sm:max-w-lg lg:max-w-2xl xl:max-w-4xl">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 lg:p-10 border border-gray-100">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-gray-800 text-center mb-6 sm:mb-8 lg:mb-10">
              Create New Meeting
            </h2>

            <div className="space-y-6 sm:space-y-8">
              <div>
                <label
                  htmlFor="meetingTitle"
                  className="block text-base sm:text-lg font-medium text-gray-700 mb-2 sm:mb-4"
                >
                  Meeting Title
                </label>
                <input
                  id="meetingTitle"
                  type="text"
                  value={meetingName}
                  onChange={(e) => setMeetingName(e.target.value)}
                  placeholder="Enter meeting title"
                  className="w-full px-4 py-3 sm:px-6 sm:py-4 text-base sm:text-lg border border-gray-200 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800 placeholder-gray-400 bg-white"
                  onKeyPress={(e) => e.key === "Enter" && createMeeting()}
                />
              </div>

              <button
                onClick={createMeeting}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-300 to-purple-300 text-white font-semibold py-4 px-6 sm:py-5 sm:px-8 text-lg sm:text-xl rounded-xl sm:rounded-2xl hover:from-blue-300 hover:to-purple-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 shadow-lg"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 sm:w-6 sm:h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Meeting...</span>
                  </>
                ) : (
                  <span>Create Meeting</span>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-sm sm:max-w-lg lg:max-w-2xl">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-6 sm:p-8 lg:p-12 border border-gray-100">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-semibold text-gray-800 mb-2 sm:mb-4">
                Meeting Created!
              </h2>
              <p className="text-base sm:text-lg lg:text-xl text-gray-600 px-2">
                Your meeting "{meetingName}" is ready
              </p>
            </div>

            <div className="space-y-6 sm:space-y-8">
              <div>
                <label className="block text-base sm:text-lg font-medium text-gray-700 mb-3 sm:mb-4">
                  Meeting URL
                </label>
                <div className="flex flex-col sm:flex-row rounded-xl sm:rounded-2xl border border-gray-200 overflow-hidden bg-white">
                  <input
                    type="text"
                    value={meetingUrl}
                    readOnly
                    className="flex-1 px-4 py-3 sm:px-6 sm:py-4 text-gray-600 text-sm sm:text-base lg:text-lg font-mono bg-gray-50 focus:outline-none break-all"
                  />
                  <button
                    onClick={copyToClipboard}
                    className={`px-4 py-3 sm:px-6 sm:py-4 font-semibold transition-colors text-base sm:text-lg border-t sm:border-t-0 sm:border-l border-gray-200 ${
                      copySuccess
                        ? "bg-green-500 text-white"
                        : "bg-blue-500 text-white hover:bg-blue-600"
                    }`}
                  >
                    <Copy className="w-4 h-4 sm:w-5 sm:h-5 mx-auto" />
                  </button>
                </div>
                {copySuccess && (
                  <p className="text-green-600 text-sm sm:text-base lg:text-lg mt-3 sm:mt-4 flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                    Copied to clipboard!
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:grid sm:grid-cols-2 gap-4 sm:gap-6">
                <button
                  onClick={startMeeting}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-4 px-6 sm:py-5 sm:px-8 text-lg sm:text-xl rounded-xl sm:rounded-2xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 flex items-center justify-center space-x-3 shadow-lg order-1"
                >
                  <Video className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span>Start Meeting</span>
                </button>

                <button
                  onClick={createNewMeeting}
                  className="bg-gray-100 text-gray-700 font-semibold py-4 px-6 sm:py-5 sm:px-8 text-lg sm:text-xl rounded-xl sm:rounded-2xl hover:bg-gray-200 transition-all duration-200 flex items-center justify-center space-x-3 shadow-lg order-2"
                >
                  <Plus className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span>New Meeting</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}