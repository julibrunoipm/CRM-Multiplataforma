#include "crm/domain/Role.hpp"
#include "crm/domain/User.hpp"

#include <cassert>
#include <stdexcept>

using namespace std;

int main()
{
    crm::User seller("user-1", "Ana", "ana@empresa.com", crm::Role::Seller);
    assert(seller.isActive());
    assert(!seller.canViewTeamMetrics());
    assert(!seller.canManageUsers());
    assert(crm::roleToString(seller.role()) == "vendedor");

    seller.setRole(crm::Role::Manager);
    assert(seller.canViewTeamMetrics());
    assert(!seller.canManageUsers());

    seller.setRole(crm::Role::Administrator);
    assert(seller.canManageUsers());
    assert(crm::roleFromString("administrador") == crm::Role::Administrator);

    bool invalidRoleRejected = false;
    try {
        static_cast<void>(crm::roleFromString("invitado"));
    } catch (const invalid_argument&) {
        invalidRoleRejected = true;
    }
    assert(invalidRoleRejected);

    seller.setActive(false);
    assert(!seller.isActive());

    return 0;
}
