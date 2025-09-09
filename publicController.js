import Slot from "../models/Slot.js";

export const getSearch = async (req, res) => {
  const q = (req.query.q || "").trim();
  let results = [];
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    results = await Slot.find({
      $or: [{ facultyName: rx }, { initials: rx }, { course: rx }],
      status: "AVAILABLE",
    })
      .sort({ date: 1, startTime: 1 })
      .lean();
  }
  res.render("search", { q, results });
};
