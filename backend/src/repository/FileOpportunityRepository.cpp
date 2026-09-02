#include "crm/repository/FileOpportunityRepository.hpp"

#include <fstream>
#include <iomanip>
#include <stdexcept>

using namespace std;

namespace crm {

FileOpportunityRepository::FileOpportunityRepository(filesystem::path filePath)
    : filePath_(move(filePath))
{
    load();
}

void FileOpportunityRepository::add(const Opportunity& opportunity)
{
    const auto [iterator, inserted] = opportunities_.emplace(opportunity.id(), opportunity);
    static_cast<void>(iterator);
    if (!inserted) {
        throw invalid_argument("Ya existe una oportunidad con el identificador " + opportunity.id());
    }
    save();
}

optional<Opportunity> FileOpportunityRepository::findById(const string& id) const
{
    const auto iterator = opportunities_.find(id);
    return iterator == opportunities_.end() ? nullopt : optional<Opportunity>(iterator->second);
}

vector<Opportunity> FileOpportunityRepository::findAll() const
{
    vector<Opportunity> result;
    result.reserve(opportunities_.size());
    for (const auto& [id, opportunity] : opportunities_) {
        static_cast<void>(id);
        result.push_back(opportunity);
    }
    return result;
}

void FileOpportunityRepository::update(const Opportunity& opportunity)
{
    const auto iterator = opportunities_.find(opportunity.id());
    if (iterator == opportunities_.end()) {
        throw out_of_range("No existe la oportunidad " + opportunity.id());
    }
    iterator->second = opportunity;
    save();
}

bool FileOpportunityRepository::remove(const string& id)
{
    const bool removed = opportunities_.erase(id) > 0;
    if (removed) {
        save();
    }
    return removed;
}

size_t FileOpportunityRepository::size() const { return opportunities_.size(); }

void FileOpportunityRepository::load()
{
    ifstream file(filePath_);
    if (!file) {
        return;
    }

    string id;
    string clientId;
    string sellerId;
    string description;
    double amount = 0.0;
    string statusStr;

    while (file >> quoted(id) >> quoted(clientId) >> quoted(sellerId)
                >> quoted(description) >> amount >> quoted(statusStr)) {
        Opportunity opp(id, clientId, sellerId, description, amount);
        opp.changeStatus(saleStatusFromString(statusStr));
        opportunities_.emplace(opp.id(), opp);
    }
}

void FileOpportunityRepository::save() const
{
    if (!filePath_.parent_path().empty()) {
        filesystem::create_directories(filePath_.parent_path());
    }

    ofstream file(filePath_, ios::trunc);
    if (!file) {
        throw runtime_error("No se pudo guardar el archivo de oportunidades");
    }

    for (const auto& [id, opp] : opportunities_) {
        static_cast<void>(id);
        file << quoted(opp.id()) << ' '
             << quoted(opp.clientId()) << ' '
             << quoted(opp.sellerId()) << ' '
             << quoted(opp.description()) << ' '
             << opp.amount() << ' '
             << quoted(saleStatusToString(opp.status())) << '\n';
    }
}

}  // namespace crm
