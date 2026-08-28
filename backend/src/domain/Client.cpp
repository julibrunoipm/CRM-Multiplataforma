#include "crm/domain/Client.hpp"

#include <stdexcept>
#include <utility>

using namespace std;

namespace crm {

namespace {

void requireText(const string& value, const string& fieldName)
{
    if (value.empty()) {
        throw invalid_argument(fieldName + " no puede estar vacío");
    }
}

}  // namespace

Client::Client(string id, string name, string assignedSellerId)
    : id_(move(id)),
      name_(move(name)),
      assignedSellerId_(move(assignedSellerId))
{
    requireText(id_, "El identificador");
    requireText(name_, "El nombre");
    requireText(assignedSellerId_, "El vendedor asignado");
}

const string& Client::id() const { return id_; }
const string& Client::name() const { return name_; }
const string& Client::email() const { return email_; }
const string& Client::phone() const { return phone_; }
const string& Client::needs() const { return needs_; }
const string& Client::assignedSellerId() const { return assignedSellerId_; }
bool Client::isActive() const { return active_; }

void Client::setName(string name)
{
    requireText(name, "El nombre");
    name_ = move(name);
}

void Client::setEmail(string email) { email_ = move(email); }
void Client::setPhone(string phone) { phone_ = move(phone); }
void Client::setNeeds(string needs) { needs_ = move(needs); }

void Client::setAssignedSellerId(string sellerId)
{
    requireText(sellerId, "El vendedor asignado");
    assignedSellerId_ = move(sellerId);
}

void Client::setActive(const bool active) { active_ = active; }

}  // namespace crm
