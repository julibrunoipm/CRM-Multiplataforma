#include "crm/domain/Opportunity.hpp"

#include <stdexcept>
#include <utility>

using namespace std;

namespace crm {

namespace {

void requireText(const string& value, const string& fieldName)
{
    if (value.empty()) {
        throw invalid_argument(fieldName + " no puede estar vacio");
    }
}

}  // namespace

Opportunity::Opportunity(
    string id,
    string clientId,
    string sellerId,
    string description,
    const double amount)
    : id_(move(id)),
      clientId_(move(clientId)),
      sellerId_(move(sellerId)),
      description_(move(description)),
      amount_(amount)
{
    requireText(id_, "El identificador");
    requireText(clientId_, "El cliente");
    requireText(sellerId_, "El vendedor");
    requireText(description_, "La descripcion");

    if (amount_ < 0) {
        throw invalid_argument("El monto no puede ser negativo");
    }
}

const string& Opportunity::id() const { return id_; }
const string& Opportunity::clientId() const { return clientId_; }
const string& Opportunity::sellerId() const { return sellerId_; }
const string& Opportunity::description() const { return description_; }
double Opportunity::amount() const { return amount_; }
SaleStatus Opportunity::status() const { return status_; }

void Opportunity::setDescription(string description)
{
    requireText(description, "La descripcion");
    description_ = move(description);
}

void Opportunity::setAmount(const double amount)
{
    if (amount < 0) {
        throw invalid_argument("El monto no puede ser negativo");
    }
    amount_ = amount;
}

void Opportunity::changeStatus(const SaleStatus newStatus)
{
    if (isClosed(status_)) {
        throw logic_error("Una oportunidad cerrada no puede cambiar de estado");
    }
    if (newStatus == SaleStatus::Contact && status_ != SaleStatus::Contact) {
        throw logic_error("La oportunidad no puede volver al estado de contacto");
    }
    status_ = newStatus;
}

}  // namespace crm
