#include "crm/domain/User.hpp"

#include <utility>

using namespace std;

namespace crm {

User::User(string id, string name, string email, const Role role)
    : id_(move(id)),
      name_(move(name)),
      email_(move(email)),
      role_(role)
{
}

const string& User::id() const { return id_; }
const string& User::name() const { return name_; }
const string& User::email() const { return email_; }
Role User::role() const { return role_; }
bool User::isActive() const { return active_; }

void User::setRole(const Role role) { role_ = role; }
void User::setActive(const bool active) { active_ = active; }

bool User::canViewTeamMetrics() const
{
    return role_ == Role::Manager || role_ == Role::Administrator;
}

bool User::canManageUsers() const
{
    return role_ == Role::Administrator;
}

}  // namespace crm
