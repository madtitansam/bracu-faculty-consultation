// server/controllers/authController.js
export const renderSignup = (req, res) => {
  const msg = req.session.msg || "";
  const error = req.session.error || "";
  req.session.msg = ""; req.session.error = "";
  res.render("signup", { msg, error });
};

export const renderLogin = (req, res) => {
  const msg = req.session.msg || "";
  const error = req.session.error || "";
  req.session.msg = ""; req.session.error = "";

  // expose a tiny summary for the page (optional)
  const user = req.session.user || null;
  res.render("login", { msg, error, user });
};

// POST /auth/signup — no DB/auth, just stash minimal identity then redirect
export const postSignup = (req, res) => {
  const {
    name = "",
    email = "",
    role = "STUDENT",
    password = "",
    studentId = "",
    initials = "",
  } = req.body;

  const upperRole = String(role).toUpperCase();
  const safeName = name.trim() || upperRole;
  const safeEmail = (email || "").trim();

  if (upperRole === "STUDENT") {
    const sid = (studentId || "").trim();
    if (!sid) {
      req.session.error = "Please provide your Student ID.";
      return res.redirect("/signup");
    }

    req.session.user = { name: safeName, role: "STUDENT", userId: sid, email: safeEmail };
    req.session.student = { name: safeName, studentId: sid };
    req.session.faculty = null;
    req.session.admin = null;

    req.session.msg = "Signed up as student.";
    return res.redirect("/student/dashboard");
  }

  if (upperRole === "FACULTY") {
    const ini = (initials || "").trim().toUpperCase();
    if (!ini) {
      req.session.error = "Please provide your initials.";
      return res.redirect("/signup");
    }

    req.session.user = { name: safeName, role: "FACULTY", userId: ini, email: safeEmail };
    req.session.faculty = { name: safeName, initials: ini };
    req.session.student = null;
    req.session.admin = null;

    req.session.msg = "Signed up as faculty.";
    return res.redirect("/faculty/dashboard");
  }

  // ADMIN
  req.session.user = { name: safeName, role: "ADMIN", userId: "ADMIN", email: safeEmail };
  req.session.admin = { name: safeName, email: safeEmail };
  req.session.faculty = null;
  req.session.student = null;

  req.session.msg = "Signed up as admin.";
  return res.redirect("/admin/dashboard");
};

// POST /auth/login — mirror the same identities as signup
export const postLogin = (req, res) => {
  const { role = "STUDENT", studentId = "", initials = "", name = "" } = req.body;
  const upperRole = String(role).toUpperCase();
  const safeName = name.trim() || upperRole;

  if (upperRole === "STUDENT") {
    const sid = (studentId || "").trim();
    if (!sid) {
      req.session.error = "Please provide your Student ID.";
      return res.redirect("/login");
    }

    req.session.user = { name: safeName, role: "STUDENT", userId: sid };
    req.session.student = { name: safeName, studentId: sid };
    req.session.faculty = null; req.session.admin = null;

    return res.redirect("/student/dashboard");
  }

  if (upperRole === "FACULTY") {
    const ini = (initials || "").trim().toUpperCase();
    if (!ini) {
      req.session.error = "Please provide your initials.";
      return res.redirect("/login");
    }

    req.session.user = { name: safeName, role: "FACULTY", userId: ini };
    req.session.faculty = { name: safeName, initials: ini };
    req.session.student = null; req.session.admin = null;

    return res.redirect("/faculty/dashboard");
  }

  // ADMIN
  req.session.user = { name: safeName, role: "ADMIN", userId: "ADMIN" };
  req.session.admin = { name: safeName };
  req.session.faculty = null; req.session.student = null;

  return res.redirect("/admin/dashboard");
};

export const logout = (req, res) => {
  // fully reset the session state used by dashboards
  delete req.session.user;
  delete req.session.student;
  delete req.session.faculty;
  delete req.session.admin;

  req.session.msg = "Logged out.";
  res.redirect("/login");
};
