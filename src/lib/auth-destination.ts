export function postAuthPath(isAdmin: boolean): "/admin" | "/account" {
  return isAdmin ? "/admin" : "/account";
}
