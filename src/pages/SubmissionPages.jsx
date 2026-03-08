import BackGround3 from "../components/Background3";
import Header from "../components/Header";
import HeadingCard from "../components/HeadingCard";
import grid from "../assets/images/grid.png";
import ProposalCard from "../components/ProposalCard";
import { useEffect, useState, useMemo, useCallback } from "react";
import useDisplayScaling from "../hooks/useDisplayScale";
import LeaderBoardSubmission from "../components/LeaderBoardSubmission";
import SubmissionModal from "../components/SubmissionModal";
import { BiChevronDown } from "react-icons/bi";
import api from "../lib/api";
import SubmissionPostModal from "../components/SubmissionPostModal";
import { useAccount } from "wagmi";

const SubmissionPages = () => {
  const { address } = useAccount();

  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const [tab, setTab] = useState("allSubmission");
  const [open, setOpen] = useState(false);

  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState("Upvotes");
  const options = ["Upvotes", "Downvotes", "Comments", "Scores"];

  const displayScale = useDisplayScaling();
  const [scale, setScale] = useState(displayScale * 100);

  const [loading, setLoading] = useState(false);
  const [allItems, setAllItems] = useState([]);
  const [myItems, setMyItems] = useState([]);
  const [leaders, setLeaders] = useState([]);

  const [postOpen, setPostOpen] = useState(false);
  const [activePostId, setActivePostId] = useState(null);

  useEffect(() => {
    setScale(displayScale * 100);
  }, [displayScale]);

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const sortBy = useMemo(() => {
    const m = {
      Upvotes: "upvotes",
      Downvotes: "downvotes",
      Comments: "comments",
      Scores: "scores",
    };
    return m[selected] || "upvotes";
  }, [selected]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      if (tab === "leaderBoard") {
        const { data } = await api.get("/submissions/submissions/leaderboard", {
          params: { metric: "upvotes", limit: 20, phase: 1 },
        });
        setLeaders(data?.leaders || []);
        return;
      }

      const { data } = await api.get("/submissions/submissions", {
        params: { phase: 1, sortBy, order: "desc", limit: 200 },
      });

      const items = data?.items || [];
      setAllItems(items);

      const me = String(address || "").toLowerCase();
      setMyItems(me ? items.filter((x) => String(x.createdByAddress || "").toLowerCase() === me) : []);
    } catch (e) {
      console.error(e);
      setAllItems([]);
      setMyItems([]);
      setLeaders([]);
    } finally {
      setLoading(false);
    }
  }, [tab, sortBy, address]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openPost = useCallback((id) => {
    setActivePostId(id);
    setPostOpen(true);
  }, []);

  return (
    <BackGround3>
      <div
        className={`absolute ${
          scale <= 125 ? "xl:-top-12" : "top-0 xl:-top-12"
        }  left-0 w-full`}
      >
        <Header />
      </div>

      <div
        className={` flex flex-col w-[100vh] xl:w-[100vw]  absolute top-16 sm:top-36 left-1/2 -translate-x-1/2 h-[calc(100vw-20px)] ${
          scale <= 100
            ? "absolute xl:top-52 left-1/2 -translate-x-1/2 xl:h-[calc(100vh-212px)]  "
            : scale <= 125
            ? "absolute top-34 left-1/2 -translate-x-1/2 xl:h-[calc(100vh-20px)] "
            : "absolute  xl:top-27 left-1/2 -translate-x-1/2 xl:h-[calc(100vh-70px)]"
        }`}
      >
        <div>
          <div className="w-full h-[3px] bg-gradient-to-r from-transparent via-[#77ECFC] to-transparent z-10"></div>

          <div
            className="flex justify-between items-center w-full py-2"
            style={{
              background:
                "linear-gradient(to right, rgba(68,131,255,0) 0%, rgba(56,121,250,1) 70%, rgba(68,131,255,0) 98%)",
            }}
          >
            <div className=" ml-10 sm:ml-20 xl:ml-36">
              <div
                className={` w-20 sm:w-full xl:w-40 flex justify-start rounded-[6px] sm:rounded-[10px] px-2 py-[3px] sm:py-1.5 text-[6px] sm:text-[10px] ${
                  scale <= 100
                    ? "xl:text-normal"
                    : scale <= 125
                    ? "xl:text-[12px]"
                    : "xl:text-[8px]"
                } `}
                style={{
                  background:
                    "linear-gradient(to left, #000000 30%, #000000af 55%, #0000003f 85%, transparent 90%)",
                }}
              >
                <div
                  className={` relative w-full   !rounded-[10px] overflow-visible shadow-md text-[0.4rem] sm:text-[0.6rem]  font-bold  z-50 ${
                    scale <= 100
                      ? " xl:text-[0.8rem] mx-2"
                      : scale <= 125
                      ? "xl:text-[0.7rem] "
                      : " xl:text-[0.5rem] "
                  }`}
                >
                  <div
                    onClick={() => setIsOpen(!isOpen)}
                    className={`w-full h-full sm:pl-4  sm:pr-8 pl-1 text-white bg-transparent gap-10  rounded-[6px] font-bold  flex items-center justify-between cursor-pointer ${
                      scale <= 100 ? "" : scale <= 125 ? " " : ""
                    }`}
                  >
                    {selected}
                    <div
                      className={`pointer-events-none rounded-r-xl absolute -right-2 top-0 h-full sm:w-[20px] w-2 flex items-center justify-center ${
                        scale <= 100 ? "" : scale <= 125 ? " " : ""
                      }`}
                    >
                      <BiChevronDown size={28} />
                    </div>
                  </div>

                  {isOpen && (
                    <div
                      className={`absolute left-0 top-full mt-1 w-full bg-black text-white rounded-md  shadow-lg z-50 text-[0.3rem] sm:text-[0.5rem] ${
                        scale <= 100
                          ? "xl:text-[10px]"
                          : scale <= 125
                          ? " xl:text-[10px]"
                          : "xl:text-[10px]"
                      }`}
                    >
                      {options.map((option, idx) => (
                        <div
                          key={idx}
                          className="sm:px-3 sm:py-1 px-1 py-[2px] hover:bg-[#4483FF]  cursor-pointer"
                          onClick={() => {
                            setSelected(option);
                            setIsOpen(false);
                          }}
                        >
                          {option}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <HeadingCard
                heading={"All Submission"}
                id={"allSubmission"}
                tab={true}
                activeTab={tab}
                setTab={() => {
                  setTab("allSubmission");
                }}
                bgColor={"bg-black"}
                image={grid}
                textSize={` text-blue-500 text-[8px] sm:text-[16px] font-medium text-center py-[2px]  ${
                  scale <= 100
                    ? "xl:text-[16px]"
                    : scale <= 125
                    ? "xl:text-[12px]"
                    : "xl:text-[10px]"
                }`}
                width={" w-22 sm:w-40 xl:w-40"}
                backgroundSize={"100% 100%"}
                scale={scale}
              />
              <HeadingCard
                heading={"Lead Board"}
                id={"leaderBoard"}
                tab={true}
                scale={scale}
                activeTab={tab}
                setTab={() => {
                  setTab("leaderBoard");
                }}
                bgColor={"bg-black"}
                image={grid}
                textSize={` text-blue-500 text-[8px] sm:text-[16px] font-medium text-center py-[2px] ${
                  scale <= 100
                    ? "xl:text-[16px]"
                    : scale <= 125
                    ? "xl:text-[12px]"
                    : "xl:text-[10px]"
                }`}
                width={" w-22 sm:w-40 xl:w-40"}
                backgroundSize={"100% 100%"}
              />
              <HeadingCard
                heading={"Your Submission"}
                id={"yourSubmission"}
                tab={true}
                activeTab={tab}
                setTab={() => {
                  setTab("yourSubmission");
                }}
                bgColor={"bg-black"}
                image={grid}
                textSize={` text-blue-500 text-[8px] sm:text-[16px] font-medium text-center py-[2px] ${
                  scale <= 100
                    ? "xl:text-[16px]"
                    : scale <= 125
                    ? "xl:text-[12px]"
                    : "xl:text-[10px]"
                }`}
                scale={scale}
                width={" w-22 sm:w-40 xl:w-40"}
                backgroundSize={"100% 100%"}
              />
            </div>

            <div className=" mr-10 sm:mr-20 xl:mr-36">
              <div
                className={`w-full xl:w-40 flex justify-start rounded-[6px] sm:rounded-[10px] px-2 py-[3px] sm:py-1.5  cursor-pointer text-[0.4rem] sm:text-[0.6rem] ${
                  scale <= 100
                    ? "xl:text-[0.8rem]"
                    : scale <= 125
                    ? "xl:text-[0.7rem]"
                    : "xl:text-[0.5rem]"
                } `}
                style={{
                  background:
                    "linear-gradient(to right, #000000 30%, #000000af 55%, #0000003f 85%, transparent 90%)",
                }}
                onClick={() => {
                  setOpen(true);
                }}
              >
                <div className="w-full font-semibold text-white ">
                  + Create Submission
                </div>
              </div>
            </div>
          </div>

          <div className="mb-4 w-full h-[3px] bg-gradient-to-r from-transparent via-[#77ECFC] to-transparent z-10"></div>
        </div>

        <div
          className={`flex-1 mx-24  bg-white/9 rounded-t-xl shadow-2xl  max-h-[68.4vw] sm:max-h-[70vw] px-6 lg:max-h-[800px] ${
            scale <= 100
              ? "xl:max-h-[68.4vh]"
              : scale <= 125
              ? "xl:max-h-[72vh]"
              : "xl:max-h-[80vh]"
          }`}
          style={{
            boxShadow:
              "-12px 0 24px rgba(0, 0, 0, 0.6), 12px 0 12px rgba(0, 0, 0, 0.6)",
          }}
        >
          <div
            className={`overflow-y-auto ${
              windowSize?.width > 1280 ? "custom-scrollbar3" : ""
            }  pr-4 h-full`}
          >
            {tab === "yourSubmission" ? (
              <div
                className={`grid grid-cols-4 py-4 sm:pt-y xl:pt-10 px-4 gap-2 sm:gap-4 xl:gap-6 lg:px-20 lg:py-10 xl:px-28 xl:py-16`}
              >
                {(myItems || []).map((item) => (
                  <ProposalCard
                    key={item._id}
                    windowSize={windowSize}
                    scale={scale}
                    submission={item}
                    onOpen={() => openPost(item._id)}
                  />
                ))}
              </div>
            ) : tab === "allSubmission" ? (
              <div
                className={`grid grid-cols-4 py-4 sm:pt-y xl:pt-10 px-4 gap-2 sm:gap-4 xl:gap-6 lg:px-20 lg:py-10 xl:px-28 xl:py-16`}
              >
                {(allItems || []).map((item) => (
                  <ProposalCard
                    key={item._id}
                    windowSize={windowSize}
                    scale={scale}
                    submission={item}
                    onOpen={() => openPost(item._id)}
                  />
                ))}
              </div>
            ) : (
              <>
                <LeaderBoardSubmission
                  windowSize={windowSize}
                  scale={scale}
                  leaders={leaders}
                  metric={selected.toLowerCase()} // "Upvotes" -> "upvotes"
                  onOpenSubmission={(id) => openPost(id)}
                />
              </>
            )}
          </div>
        </div>
      </div>

      <SubmissionModal
        windowSize={windowSize}
        scale={scale}
        isOpen={open}
        setOpen={setOpen}
        onSubmitted={() => loadData()}
      />

      {postOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
        <SubmissionPostModal
          scale={scale}
          windowSize={windowSize}
          onClose={() => setPostOpen(false)}
          submissionId={activePostId}
        />
        </div>
      )}
    </BackGround3>
  );
};

export default SubmissionPages;
