const { validateToken } = require("../services/authentication");
// function checkForAuthCookie(cookieName) {
//   console.log(cookieName, "cookie");
//   return (req, res, next) => {
//     const tokenCookieValue = req.cookies[cookieName];
//     if (!tokenCookieValue) {
//       next();
//     }

//     try {
//       const userPayload = validateToken(tokenCookieValue);
//       req.user = userPayload;
//     } catch (err) {}
//     return next();
//   };
// }

function checkForAuthCookie(cookieName) {
  return (req, res, next) => {
    const tokenCookieValue = req.cookies[cookieName];
    if (!tokenCookieValue) {
      return next();
    }

    try {
      const userPayload = validateToken(tokenCookieValue);
      req.user = userPayload;
    } catch (err) {
      console.log("Invalid token:", err.message);
    }
    return next();
  };
}

module.exports = {
  checkForAuthCookie,
};
