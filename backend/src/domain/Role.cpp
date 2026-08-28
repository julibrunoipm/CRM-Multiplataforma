#include "crm/domain/Role.hpp"

#include <stdexcept>

using namespace std;

namespace crm {

string roleToString(const Role role)
{
    switch (role) {
    case Role::Seller:
        return "vendedor";
    case Role::Manager:
        return "gerente";
    case Role::Administrator:
        return "administrador";
    }

    throw invalid_argument("Rol desconocido");
}

Role roleFromString(const string_view role)
{
    if (role == "vendedor") {
        return Role::Seller;
    }
    if (role == "gerente") {
        return Role::Manager;
    }
    if (role == "administrador") {
        return Role::Administrator;
    }

    throw invalid_argument("Rol desconocido: " + string(role));
}

}  // namespace crm
