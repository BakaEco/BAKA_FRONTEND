import { HiX } from "react-icons/hi";
import { FaTimes } from "react-icons/fa";
import { useState, useCallback, useMemo, memo } from "react";
import Select2 from "./Select2";
import pattern from "../assets/images/patern.png";
import Button2 from "./Button2";
import grid from "../assets/images/grid.png";
import SubmissionPostModal from "./SubmissionPostModal";
import api from "../lib/api";
import { useAccount } from "wagmi";
import { normalizeProfile } from "../lib/profile";
import { toast } from "react-toastify";

const ModalContent = memo(
  ({
    isLarge,
    scale,
    selectedFile,
    character,
    handleTextChange,
    handleFileChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    setSelectedFile,
    onClose,
    maxCharacters,
    setNext,
    title,
    setTitle,
    proposalType,
    setProposalType,
    onSubmitDb,
  }) => {
    const modalStyle = useMemo(
      () =>
        scale <= 100
          ? "w-[52vw] h-[600px]"
          : scale <= 125
          ? "w-[60vw] h-[75vh]"
          : "w-[55vw] h-[80vh]",
      [scale]
    );

    return (
      <div
        className={`relative rounded-xl px-10 py-6 sm:py-8 sm:px-14 shadow-lg flex flex-col ${
          isLarge
            ? modalStyle
            : "w-[65vh] sm:w-[80vh] lg:w-[77vw] lg:h-[60vw] sm:h-[65vw] h-[80vw]"
        } ${
          scale <= 100
            ? "xl:py-8 xl:px-16"
            : scale <= 125
            ? "xl:py-6 xl:px-10"
            : "xl:py-4 xl:px-8"
        } overflow-hidden`}
        style={{
          background: `linear-gradient(to bottom, 
          #FFFFFF 0%, 
          #FEFCF8 11%, 
          #FEF5E7 26%, 
          #FDE9CB 100%)`,
        }}
      >
        <button
          onClick={onClose}
          className={`absolute top-4 right-4 bg-[#D92121] text-white rounded-full ${
            isLarge ? "w-6 h-6" : "w-4 h-4"
          } flex items-center justify-center cursor-pointer`}
        >
          <HiX size={14} />
        </button>

        <div className=" mb-2 sm:mb-3 xl:mb-4">
          <h1
            className={`text-[1.4rem] sm:text-[2rem] font-bold mb-3 sm:mb-4 bg-gradient-to-b from-[#4483FF] from-31% to-[#294F99] to-86% text-transparent bg-clip-text ${
              scale <= 100
                ? "xl:text-[2rem] xl:mb-6"
                : scale <= 125
                ? "xl:text-[2rem] xl:mb-6"
                : "xl:text-[1.5rem] xl:mb-6"
            }`}
          >
            Create Your Fragment
          </h1>
          <div
            className={`bg-[#4483FF] font-medium text-transparent bg-clip-text text-[0.6rem] sm:text-[0.8rem] flex justify-start items-center gap-2 ${
              scale <= 100
                ? "xl:text-sm"
                : scale <= 125
                ? "xl:text-[0.7rem]"
                : "xl:text-[0.6rem]"
            }`}
          >
            <p>Type</p>
            <Select2 scale={scale} value={proposalType} onChange={setProposalType} />
            <p>Story/Character</p>
          </div>
        </div>

        <div className=" mb-2 sm:mb-3 xl:mb-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`w-40 sm:w-60 bg-[#4483FF] text-[0.6rem] rounded-lg px-4 py-1 text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              scale <= 100
                ? "xl:w-78 xl:rounded-lg"
                : scale <= 125
                ? "xl:w-68 xl:h-6 xl:text-[0.8rem] xl:rounded-lg"
                : "xl:w-40 xl:h-5 xl:text-[0.6rem] xl:rounded-[6px]"
            }`}
            placeholder="Title"
          />
        </div>

        <div className="grid grid-cols-3 gap-4 flex-grow">
          <div className="col-span-2 flex flex-col relative mb-4">
            <div className="flex-grow flex flex-col relative">
              <div
                className="absolute inset-0 rounded-lg z-0"
                style={{
                  backgroundColor: "#4483FF",
                }}
              ></div>

              <div
                className="absolute inset-0 rounded-lg z-0"
                style={{
                  backgroundImage: `url(${pattern})`,
                  backgroundSize: "200% 150%",
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                  opacity: 0.2,
                }}
              ></div>

              <textarea
                value={character}
                onChange={handleTextChange}
                maxLength={maxCharacters}
                className={`w-full h-full border rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-blue-500 resize-none relative z-10 bg-transparent text-[0.5rem] sm:text-[0.9rem] ${
                  scale <= 100
                    ? "xl:text-[0.8rem]"
                    : scale <= 125
                    ? "xl:text-[0.7rem]"
                    : "xl:text-[0.5rem]"
                }`}
                placeholder="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur."
              />

              <div
                className={`text-right text-white mt-2 absolute bottom-2 right-2 z-10 text-[0.5rem] sm:text-[0.9rem] ${
                  scale <= 100
                    ? "xl:text-[0.8rem]"
                    : scale <= 125
                    ? "xl:text-[0.7rem]"
                    : "xl:text-[0.5rem]"
                }`}
              >
                {character.length}/{maxCharacters}
              </div>
            </div>
          </div>

          <div className="col-span-1 flex flex-col">
            <div className="flex-grow flex flex-col">
              <div
                className={`rounded-lg  text-center h-full flex flex-col ${
                  !selectedFile ? "justify-center" : ""
                } relative`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div
                  className="absolute inset-0 rounded-lg z-0"
                  style={{
                    backgroundColor: "#4483FF",
                  }}
                ></div>

                <div
                  className="absolute inset-0 rounded-lg z-0"
                  style={{
                    backgroundImage: `url(${pattern})`,
                    backgroundSize: "300% 150%",
                    backgroundPosition: "center",
                    opacity: 0.2,
                  }}
                ></div>

                <div className=" z-10 ">
                  <input
                    type="file"
                    id="file-upload"
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />

                  <label htmlFor="file-upload" className="cursor-pointer w-full  h-full">
                    <div
                      className={`flex flex-col items-center justify-center  h-[28vw] sm:h-[30vw] ${
                        scale <= 100
                          ? "xl:h-[34vh]"
                          : scale <= 125
                          ? "xl:h-[37vh]"
                          : "xl:h-[39vh]"
                      }`}
                    ></div>
                  </label>

                  {selectedFile && (
                    <div className="flex flex-col h-full items-center justify-center left-1/2 -translate-x-[50%] absolute top-0  ">
                      <div className="flex items-center justify-center mb-2">
                        <img
                          src={URL.createObjectURL(selectedFile)}
                          alt="Preview"
                          className="max-w-full max-h-16 sm:max-h-30 xl:max-h-36 object-contain rounded-md border-2 border-gray-600"
                        />
                      </div>
                      <div className="flex flex-col items-center">
                        <span
                          className={`text-white/90 text-[0.5rem] text-center sm:text-[0.5rem] ${
                            scale <= 100
                              ? "xl:text-[0.7rem]"
                              : scale <= 125
                              ? "xl:text-[0.5rem]"
                              : "xl:text-[0.5rem]"
                          }`}
                        >
                          {selectedFile.name}
                        </span>
                        <span
                          className={`text-white/90 text-[0.5rem] sm:text-[0.5rem] ${
                            scale <= 100
                              ? "xl:text-[0.6rem]"
                              : scale <= 125
                              ? "xl:text-[0.5rem]"
                              : "xl:text-[0.5rem]"
                          }`}
                        >
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                    </div>
                  )}

                  {selectedFile && (
                    <button
                      onClick={() => setSelectedFile(null)}
                      className="mt-2 text-white hover:text-red-400 hover:bg-transparent p-1 bg-red-500 cursor-pointer rounded-full transition-colors self-center absolute top-2 right-3"
                      title="Remove image"
                    >
                      <FaTimes className=" w-2 h-2 xl:w-4 xl:h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div
                className={`flex justify-between text-[#4483FF] text-[0.5rem] sm:text-[0.5rem] ${
                  scale <= 100
                    ? "xl:text-[0.7rem]"
                    : scale <= 125
                    ? "xl:text-[0.5rem]"
                    : "xl:text-[0.5rem]"
                }`}
              >
                <p>Upload Image here</p>
                <p></p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button2
                heading={"Submit"}
                onClick={async () => {
                  await onSubmitDb();
                  setNext(true);
                }}
                bgColor={"bg-black"}
                image={grid}
                textSize={`text-blue-500 text-white text-[0.5rem] sm:text-[0.7rem] font-medium text-center py-[2px] ${
                  scale <= 100
                    ? "xl:text-[0.7rem]"
                    : scale <= 125
                    ? "xl:text-[0.6rem]"
                    : "xl:text-[0.5rem]"
                }`}
                width={"w-22 sm:w-30 xl:w-20"}
                backgroundSize={"100% 100%"}
                noPadding
                scale={scale}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }
);

ModalContent.displayName = "ModalContent";

const SubmissionModal = ({ scale, windowSize, isOpen, setOpen, onSubmitted }) => {
  const { address } = useAccount();

  // ✅ ALL hooks must run on every render (open or closed)
  const [selectedFile, setSelectedFile] = useState(null);
  const [character, setCharacter] = useState("");
  const [title, setTitle] = useState("");
  const [proposalType, setProposalType] = useState("story"); // story/character
  const [isDragging, setIsDragging] = useState(false);
  const [next, setNext] = useState(false);
  const [createdId, setCreatedId] = useState(null);

  const maxCharacters = 800;
  const maxFileSize = 5;

  const processFile = useCallback(
    (file) => {
      if (file) {
        if (file.size > maxFileSize * 1024 * 1024) {
          alert(`File size must be less than ${maxFileSize}MB`);
          return;
        }
        if (!file.type.startsWith("image/")) {
          alert("Please select an image file");
          return;
        }
        setSelectedFile(file);
      }
    },
    [maxFileSize]
  );

  const handleFileChange = useCallback(
    (event) => {
      const file = event.target.files?.[0];
      processFile(file);
    },
    [processFile]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const files = e.dataTransfer.files;
      if (files.length > 0) processFile(files[0]);
    },
    [processFile]
  );

  const handleTextChange = useCallback((e) => {
    setCharacter(e.target.value);
  }, []);

  const onModalClose = useCallback(() => {
    setNext(false);
    setCreatedId(null);
    // Reset form
    setSelectedFile(null);
    setCharacter("");
    setTitle("");
    setProposalType("story");
    setOpen(false);
  }, [setOpen]);

  const onSubmitDb = useCallback(async () => {
    try {
      if (!address) return toast.error("Connect wallet");

      const profResp = await api.get("/user/profile", { params: { address } });
      const prof = normalizeProfile(profResp);

      if (!prof?.isBakaHolder) return toast.error("Not allowed");

      const type = String(proposalType || "story").toLowerCase();
      const safeType = type === "character" ? "character" : "story";

      const fd = new FormData();
      fd.append("title", title || "Tittle");
      fd.append("type", safeType);
      fd.append("text", character || "");
      fd.append("phase", 1);
      fd.append("createdByAddress", address);
      if (selectedFile) fd.append("image", selectedFile);

      const { data } = await api.post("/submissions/submissions", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const sub = data?.submission || data?.item;
      if (sub?._id) setCreatedId(sub._id);

      toast.success("Submitted!");
      onSubmitted?.();

        // 🔥 Reset fields here
        setSelectedFile(null);
        setCharacter("");
        setTitle("");
        setProposalType("story");

        setNext(true);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Submit failed");
      throw e;
    }
  }, [address, title, character, selectedFile, proposalType, onSubmitted]);

  // ✅ NOW it's safe to early return (after hooks)
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      {windowSize.width < 1280 && !next ? (
        <ModalContent
          isLarge={false}
          scale={scale}
          selectedFile={selectedFile}
          character={character}
          handleTextChange={handleTextChange}
          handleFileChange={handleFileChange}
          handleDragOver={handleDragOver}
          handleDragLeave={handleDragLeave}
          handleDrop={handleDrop}
          setSelectedFile={setSelectedFile}
          onClose={onModalClose}
          maxCharacters={maxCharacters}
          setNext={setNext}
          title={title}
          setTitle={setTitle}
          proposalType={proposalType}
          setProposalType={setProposalType}
          onSubmitDb={onSubmitDb}
        />
      ) : windowSize.width > 1280 && !next ? (
        <ModalContent
          isLarge={true}
          scale={scale}
          selectedFile={selectedFile}
          character={character}
          handleTextChange={handleTextChange}
          handleFileChange={handleFileChange}
          handleDragOver={handleDragOver}
          handleDragLeave={handleDragLeave}
          handleDrop={handleDrop}
          setSelectedFile={setSelectedFile}
          onClose={onModalClose}
          maxCharacters={maxCharacters}
          setNext={setNext}
          title={title}
          setTitle={setTitle}
          proposalType={proposalType}
          setProposalType={setProposalType}
          onSubmitDb={onSubmitDb}
        />
      ) : (
        <SubmissionPostModal
          scale={scale}
          windowSize={windowSize}
          onClose={onModalClose}
          submissionId={createdId}
        />
      )}
    </div>
  );
};

export default memo(SubmissionModal);
